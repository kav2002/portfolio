import express from 'express';
import rateLimit from 'express-rate-limit';
import { pipeline } from '@xenova/transformers';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Chunk from '../models/Chunk.js';

const router = express.Router();

// 1. Initialize Pipeline Embedder asynchronously on boot
console.log('Preloading embedding model in Chat Router...');
const embedderPromise = pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2')
  .then(embedder => {
    console.log('Chat Router embedding model preloaded.');
    return embedder;
  })
  .catch(err => {
    console.error('Failed to preload embedding model in Chat Router:', err);
  });

// 2. Configure Rate Limiter (Max 10 requests per minute per IP)
const chatRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10,
  message: {
    error: 'Too many chat requests. Please try again after a minute.'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Helper: Vector dot product (calculates cosine similarity for normalized vectors)
function dotProductSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length) return 0;
  let score = 0;
  for (let i = 0; i < vecA.length; i++) {
    score += vecA[i] * vecB[i];
  }
  return score;
}

// POST /api/chat
router.post('/', chatRateLimiter, async (req, res) => {
  try {
    const { message } = req.body;

    // A. Input Validation
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length === 0) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    // Reject message if it exceeds 500 characters
    if (trimmedMessage.length > 500) {
      return res.status(400).json({ error: 'Message is too long. Maximum length is 500 characters.' });
    }

    // B. Input Sanitization
    // Strip HTML and script tags to prevent XSS / Prompt Injection
    const sanitizedMessage = trimmedMessage
      .replace(/<[^>]*>/g, '') // Strip basic HTML tags
      .replace(/javascript:/gi, '') // Strip inline JS links
      .trim();

    if (!sanitizedMessage) {
      return res.status(400).json({ error: 'Invalid message content.' });
    }

    // C. Embed Query
    const embedder = await embedderPromise;
    if (!embedder) {
      throw new Error('Embedding model is not ready.');
    }

    const output = await embedder(sanitizedMessage, { pooling: 'mean', normalize: true });
    const queryEmbedding = Array.from(output.data);

    // D. Retrieval from MongoDB
    const chunks = await Chunk.find({});
    if (chunks.length === 0) {
      return res.status(503).json({ 
        error: 'The chatbot context database is empty. Please run the ingestion script on the server first.' 
      });
    }

    // E. Calculate Cosine Similarity & Sort Chunks
    const similarityScores = chunks.map(chunk => {
      const similarity = dotProductSimilarity(queryEmbedding, chunk.embedding);
      return { chunk, similarity };
    });

    // Sort descending by similarity score
    similarityScores.sort((a, b) => b.similarity - a.similarity);

    // Retrieve Top 3 most relevant chunks
    const topMatches = similarityScores.slice(0, 3);
    
    // Filter out chunks with very low similarity (e.g. less than 0.25) to prevent trash context
    const relevantMatches = topMatches.filter(match => match.similarity >= 0.25);

    // F. Construct Context
    let contextText = '';
    const sources = [];

    if (relevantMatches.length > 0) {
      contextText = relevantMatches.map((match, idx) => {
        const sourceLabel = `${match.chunk.metadata.source}`;
        if (!sources.includes(sourceLabel)) {
          sources.push(sourceLabel);
        }
        return `[Source: ${sourceLabel}]\n${match.chunk.text}`;
      }).join('\n\n');
    } else {
      contextText = 'No specific portfolio context matches this query.';
    }

    // G. Generate LLM Answer (try Gemini API, fallback to Groq API)
    let botReply = '';

    // Strict system prompt to restrict LLM's answers to the provided context only
    const systemPrompt = `
You are a helpful and polite professional AI portfolio assistant for Kavya Koudi.
Your job is to answer questions about Kavya's resume, education, skills, and projects based ONLY on the provided Context below.

Context:
"""
${contextText}
"""

Instructions:
1. Base your answer strictly on the provided Context. Do NOT use outside knowledge, assume facts, or make up details that are not in the Context.
2. If the answer cannot be found in the Context (or if the question is unrelated to Kavya's professional background, resume, skills, or projects), politely decline to answer. For example, state: "I'm sorry, but I can only answer questions related to Kavya's professional experience, skills, projects, and background."
3. If the user asks general-purpose questions (e.g., general programming questions, coding help, mathematical equations, general science, or creative writing), politely decline to answer, explaining that your scope is limited to Kavya's portfolio.
4. Keep your responses friendly, professional, clear, and concise. Write in the third person or as a representative assistant.
5. Do not output markdown lists if not necessary, keep paragraphs readable.
`;

    const geminiKey = process.env.GEMINI_API_KEY;
    const hasGemini = geminiKey && geminiKey !== 'YOUR_GEMINI_API_KEY_HERE';
    const geminiModels = [
      'gemini-flash-lite-latest',
      'gemini-3.5-flash-lite',
      'gemini-3.8-flash'
    ];

    if (hasGemini) {
      const genAI = new GoogleGenerativeAI(geminiKey);
      for (const modelName of geminiModels) {
        try {
          console.log(`Attempting answer generation with Gemini API (${modelName})...`);
          const model = genAI.getGenerativeModel({ model: modelName });

          const chatSession = model.startChat({
            history: [],
            generationConfig: {
              maxOutputTokens: 500,
              temperature: 0.2, // Low temperature to prevent hallucination and stick to context
            }
          });

          const result = await chatSession.sendMessage(systemPrompt + `\n\nUser Question: ${sanitizedMessage}`);
          botReply = result.response.text().trim();
          if (botReply) break;
        } catch (geminiError) {
          console.error(`Gemini API (${modelName}) failed:`, geminiError.message);
        }
      }
    } else {
      console.log('Gemini API key is unconfigured, skipping to Groq fallback check.');
    }

    // Fallback to Groq API if Gemini failed or was unconfigured
    if (!botReply) {
      const groqKey = process.env.GROQ_API_KEY;
      if (!groqKey || groqKey === 'YOUR_GROQ_API_KEY_HERE') {
        return res.status(500).json({ 
          error: 'Both Gemini and Groq API keys are unconfigured or failed. Please check the server .env configurations.' 
        });
      }

      try {
        console.log('Attempting answer generation with Groq API (fallback)...');
        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${groqKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'qwen/qwen3.8-27b',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: sanitizedMessage }
            ],
            temperature: 0.2,
            max_tokens: 500
          })
        });

        if (!groqResponse.ok) {
          const errorData = await groqResponse.json();
          throw new Error(errorData.error?.message || `Groq API responded with status ${groqResponse.status}`);
        }

        const data = await groqResponse.json();
        botReply = data.choices[0].message.content.trim();
        console.log('Successfully generated answer using Groq API fallback.');
      } catch (groqError) {
        console.error('Groq API call also failed:', groqError.message);
        throw new Error('Both LLM providers (Gemini & Groq) failed to generate a response.');
      }
    }

    // H. Send Response
    res.json({
      answer: botReply,
      sources: relevantMatches.length > 0 ? sources : []
    });

  } catch (error) {
    // Security: Log detailed error message server-side, never expose server internals/stack traces to client
    console.error('Server side API Error in Chat Endpoint:', error);
    res.status(500).json({ error: 'An error occurred while processing your request. Please try again later.' });
  }
});

export default router;
