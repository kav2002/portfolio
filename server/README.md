# Portfolio RAG Chatbot - Backend & RAG Documentation

This document explains the technical architecture, security design, and execution guidelines for the Portfolio RAG (Retrieval-Augmented Generation) Chatbot backend server.

---

## 1. RAG (Retrieval-Augmented Generation) Architecture Overview

Unlike generic chatbots that answer questions based on general knowledge, a **Retrieval-Augmented Generation (RAG)** chatbot retrieves relevant data from a private dataset (in this case, your resume, skills, and projects text files) and feeds it to the Large Language Model (LLM) as context to construct a factual, personalized answer.

The implementation consists of two core phases:
1. **Ingestion Phase (Offline)**: Reading data sources, parsing, dividing them into digestible pieces (chunks), generating vector representations (embeddings), and saving them.
2. **Query Phase (Online/Real-time)**: Processing the user's question, finding the most relevant chunks in the database using vector math, augmenting the prompt with those chunks, and calling the Gemini API to get a structured reply.

```mermaid
graph TD
    %% Ingestion Flow
    subgraph Ingestion Pipeline (scripts/ingest.js)
        A[Local Data Files: resume.txt, projects.txt, skills.txt] --> B[Text Chunking: 400 chars, 50 overlap]
        B --> C[Local Embedder: @xenova/transformers / all-MiniLM-L6-v2]
        C --> D[Generate 384-d dense vectors]
        D --> E[(MongoDB Chunk Collection)]
    end

    %% Chat Query Flow
    subgraph Chat API Flow (routes/chat.js)
        F[User Question] --> G[Input Sanitization & Validation]
        G --> H[Embed user question using all-MiniLM-L6-v2]
        H --> I[Query Vector]
        I --> J[Cosine Similarity Calculation in Node.js]
        E --> J
        J --> K[Retrieve Top 3 Chunks score >= 0.25]
        K --> L[Augment Context + System Prompt]
        L --> M[Gemini 1.5 Flash API]
        M --> N[Return Answer & Sources to React Widget]
    end
```

---

## 2. Ingestion Pipeline Details

Located in [`server/scripts/ingest.js`](file:///c:/Users/kavya/Desktop/portfolio/server/scripts/ingest.js).

### A. Text Chunking
To search text effectively, we cannot feed entire documents because:
1. LLMs have context size limits and costs.
2. Large documents contain unrelated ideas, making search vectors noisy.

We split the files into chunks of **~400 characters** with a **50-character overlap**. The overlap ensures that sentences or concepts split across chunk boundaries aren't lost. 
The script adjusts the split boundary to the next space character, ensuring words are not cut mid-spelling.

### B. Vector Embeddings
An embedding is a numerical representation of semantic meaning. Text inputs that mean similar things are close to each other in vector space.
We use the **`all-MiniLM-L6-v2`** model via the **`@xenova/transformers`** library. This library runs **locally and for free** in Node.js using ONNX Runtime—meaning no external API keys are required for embedding, and no network latency is introduced during chunk generation.
- Model Output: A **384-dimensional floating-point array**.
- Cache: Loaded locally once on script startup.

### C. Storage
Each chunk is saved in the MongoDB collection `chunks` with:
- `text`: The string fragment.
- `embedding`: The 384-dimensional array.
- `metadata.source`: Category of text (e.g. "Resume", "Projects", "Skills").
- `metadata.filename`: The file it originated from.

---

## 3. Retrieval & Cosine Similarity

Located in [`server/routes/chat.js`](file:///c:/Users/kavya/Desktop/portfolio/server/routes/chat.js).

When the user asks a question (e.g., *"What is Kavya's experience with Node.js?"*):
1. The backend embeds the query using the same `all-MiniLM-L6-v2` model, yielding a 384-dimensional query vector.
2. The server pulls all chunks from MongoDB.
3. The server computes the **Cosine Similarity** between the query vector and every chunk vector. Since both vectors are normalized by the embedding model, the cosine similarity is calculated using a simple vector dot product:
   $$\text{Cosine Similarity} = \sum_{i=1}^{384} (\text{Query}[i] \times \text{Chunk}[i])$$
4. Chunks are sorted in descending order of similarity. The server picks the top 3 matches. Chunks with a similarity score of `< 0.25` are discarded to ensure irrelevant pages aren't injected into the prompt.

---

## 4. LLM Generation & Failover (Gemini + Groq Fallback)

The retrieved chunks are formatted into a template and appended to a strict **System Prompt**. This prompt restricts the LLM's answering capability.
To maximize uptime and API safety, the server uses a **failover architecture**:
1. First, it attempts to generate a response using the **Google Gemini API** (`gemini-1.5-flash`).
2. If the Gemini API is unconfigured (e.g. key is left as placeholder) or if the API call fails, the server automatically catches the exception and attempts to generate a response using the **Groq API** (using the fast `llama-3.1-8b-instant` model over native HTTPS fetch).

The system prompt restricts the AI's response boundary:
- It instructs the model to answer **only** using the retrieved context.
- It forbids using external pre-trained knowledge or guessing facts.
- It forces the model to politely decline answering if the question is unrelated to Kavya's professional background (e.g., general coding questions, math, science, or general chatting). This prevents visitors from abusing your Gemini API quota.

```javascript
// Example Prompt Structure
const systemPrompt = `
You are a helpful and polite professional AI portfolio assistant for Kavya Koudi.
Your job is to answer questions about Kavya's resume, education, skills, and projects based ONLY on the provided Context below.

Context:
[Source: Resume]
... retrieved text ...
[Source: Projects]
... retrieved text ...

Instructions:
1. Base your answer strictly on the provided Context.
2. If the answer cannot be found in the Context, politely decline.
`;
```

---

## 5. Backend Security Implementation

Security is a primary design criterion of this project:

1. **Hidden Credentials**:
   The Gemini API Key (`GEMINI_API_KEY`), Groq API Key (`GROQ_API_KEY`), and MongoDB Connection URI (`MONGODB_URI`) are stored exclusively in the backend `server/.env` file. The `.env` file is added to `server/.gitignore` to prevent leaking keys on GitHub.
2. **Server-Side Execution**:
   The React frontend never interacts with the Google Gemini API directly. It only communicates with your Express server. This hides your API limits, key, and implementation logic from browser inspection.
3. **Rate Limiting**:
   Using `express-rate-limit`, we throttle requests to a maximum of **10 requests per minute per IP address** on the `/api/chat` route. This mitigates potential denial-of-service (DoS) attempts and API key cost overruns.
4. **Input Validation**:
   Requests are rejected immediately if:
   - The body is empty or not a string.
   - The message length exceeds **500 characters** (preventing massive payloads that could raise API costs or crash similarity loops).
5. **Input Sanitization**:
   We strip HTML tags and script elements (`<script>`, inline `javascript:`, etc.) from messages using regex before sending them to the similarity checker or Gemini API, preventing cross-site scripting (XSS) and basic prompt injection.
6. **HTTP Security Headers**:
   We use `helmet.js` to set standard security headers, shielding the server from common web vulnerabilities.
7. **CORS Restrictions**:
   CORS is configured to reject calls from any origin other than your actual frontend URL (defaulting to `http://localhost:5173` in development, loaded from `FRONTEND_URL` in `.env`). It rejects wildcard `*` access.
8. **Stack Trace Masking**:
   The application intercepts unhandled exceptions in a global error middleware. It logs detailed errors locally on the server console for debugging, but returns a generic JSON error message (`"An error occurred while processing your request. Please try again later."`) to the client.

---

## 6. How to Set Up and Run

### Step 1: Environment Settings
Create a `.env` file in the `/server` folder. (We have initialized a template for you at [`server/.env`](file:///c:/Users/kavya/Desktop/portfolio/server/.env)). Update it with your credentials:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/portfolio_chatbot
GEMINI_API_KEY=your_actual_gemini_api_key_from_google_ai_studio
GROQ_API_KEY=your_actual_groq_api_key_from_groq_console
FRONTEND_URL=http://localhost:5173
```

### Step 2: Install Backend Dependencies
Run the following in the `/server` folder:
```bash
npm install
```

### Step 3: Run Ingestion
Make sure your MongoDB server is active, then run:
```bash
npm run ingest
```
*Note: On the first run, this script will download the `all-MiniLM-L6-v2` ONNX model (~90MB) from the Hugging Face repo. Subsequent runs are instant.*

### Step 4: Run Express Server
Start the backend server:
```bash
npm start
```
The server will start listening on port `5000`.

### Step 5: Start Frontend
Start the React portfolio:
```bash
# In the root portfolio directory
npm run dev
```
The chatbot widget is already integrated into the bottom-right corner and will fetch replies from `http://localhost:5000/api/chat`.
