import dns from 'dns';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Prefer IPv4 first to avoid slow IPv6 connection timeouts on external LLM API calls
dns.setDefaultResultOrder('ipv4first');

import connectDB from './config/db.js';
import chatRouter from './routes/chat.js';

// Setup file paths for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Security Middlewares
app.use(helmet()); // Basic security headers

// Configure CORS - restrict to portfolio domain to prevent unauthorized origins
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, or server-to-server)
    if (!origin) return callback(null, true);
    
    if (origin === allowedOrigin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Body Parser
app.use(express.json());

// API Routes
app.use('/api/chat', chatRouter);

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Chatbot server is healthy and running.' });
});

// 404 Not Found Handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Global Error Handler
// Security requirement: Never expose internal error stacks/messages to clients
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: 'Access denied by CORS security policy.' });
  }
  
  res.status(500).json({ error: 'A critical server error occurred. Please try again later.' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`CORS configured to allow requests from: ${allowedOrigin}`);
});
