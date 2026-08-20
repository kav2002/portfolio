import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { pipeline } from '@xenova/transformers';
import connectDB from '../config/db.js';
import Chunk from '../models/Chunk.js';

// Setup file paths for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Chunking function: splits text into chunks of ~chunkSize characters with specified overlap
function chunkText(text, chunkSize = 400, overlap = 50) {
  const chunks = [];
  let index = 0;
  
  // Normalize whitespace
  const cleanedText = text.replace(/\s+/g, ' ');
  
  while (index < cleanedText.length) {
    let end = index + chunkSize;
    
    // To prevent cutting words mid-character, find the next space
    if (end < cleanedText.length) {
      const nextSpace = cleanedText.indexOf(' ', end);
      if (nextSpace !== -1 && nextSpace - end < 30) {
        end = nextSpace;
      }
    }
    
    const chunk = cleanedText.substring(index, end).trim();
    if (chunk) {
      chunks.push(chunk);
    }
    
    index += (chunkSize - overlap);
  }
  return chunks;
}

async function runIngestion() {
  console.log('Starting ingestion pipeline...');
  
  // 1. Connect to MongoDB
  await connectDB();
  
  // 2. Load the embedding model pipeline
  // Using all-MiniLM-L6-v2 (a fast, free, local model generating 384-dimensional dense vectors)
  console.log('Loading embedding model (@xenova/transformers)... This may take a moment on first run.');
  const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  console.log('Embedding model loaded successfully.');
  
  // Define source files
  const dataDir = path.join(__dirname, '../data');
  const filesToIngest = [
    { name: 'resume.txt', source: 'Resume' },
    { name: 'projects.txt', source: 'Projects' },
    { name: 'skills.txt', source: 'Skills' }
  ];
  
  for (const fileInfo of filesToIngest) {
    const filePath = path.join(dataDir, fileInfo.name);
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${filePath}. Skipping...`);
      continue;
    }
    
    console.log(`Processing file: ${fileInfo.name}...`);
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    
    // Chunk the text
    const chunks = chunkText(fileContent, 400, 50);
    console.log(`Split ${fileInfo.name} into ${chunks.length} chunks.`);
    
    // Remove existing chunks for this file from MongoDB to avoid duplicate data on re-runs
    await Chunk.deleteMany({ 'metadata.filename': fileInfo.name });
    
    // Generate embeddings and store in database
    for (let i = 0; i < chunks.length; i++) {
      const chunkTextContent = chunks[i];
      console.log(`Generating embedding for chunk ${i + 1}/${chunks.length} of ${fileInfo.name}...`);
      
      try {
        // Generate embedding vector using the model pipeline
        const output = await embedder(chunkTextContent, { pooling: 'mean', normalize: true });
        const embedding = Array.from(output.data);
        
        // Save to MongoDB
        const newChunk = new Chunk({
          text: chunkTextContent,
          embedding: embedding,
          metadata: {
            source: fileInfo.source,
            filename: fileInfo.name
          }
        });
        
        await newChunk.save();
      } catch (err) {
        console.error(`Failed to ingest chunk ${i + 1} of ${fileInfo.name}:`, err);
      }
    }
    
    console.log(`Successfully ingested and saved ${chunks.length} chunks from ${fileInfo.name} to MongoDB.`);
  }
  
  console.log('Ingestion completed successfully!');
  process.exit(0);
}

runIngestion().catch((err) => {
  console.error('Critical failure in ingestion script:', err);
  process.exit(1);
});
