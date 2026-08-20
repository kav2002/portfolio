import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles } from 'lucide-react';
import './Chatbot.css';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  sources?: string[];
  isError?: boolean;
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hi! I'm Kavya's AI assistant. Ask me anything about Kavya's professional background, resume, skills, or projects!",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // Auto scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Focus input when chat panel opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        chatInputRef.current?.focus();
      }, 300);
    }
  }, [isOpen]);

  const toggleChat = () => setIsOpen(!isOpen);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessageText = input.trim();
    setInput('');

    // 1. Add user message to UI
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userMessageText,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // 2. Call backend chat API
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/chat';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessageText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get a response.');
      }

      // 3. Add bot message response to UI
      const botMessage: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: data.answer,
        sources: data.sources || [],
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error('Chatbot request error:', err);
      // Display friendly fallback error message in chatbot ui
      const errorMessage: Message = {
        id: `err-${Date.now()}`,
        sender: 'bot',
        text: err.message || 'Sorry, I am having trouble connecting to my brain server. Please make sure the backend server is running and try again.',
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="portfolio-chatbot-container">
      {/* 1. Floating Toggle Button */}
      <button
        onClick={toggleChat}
        className={`chatbot-toggle-btn ${isOpen ? 'active' : ''}`}
        aria-label="Toggle Chatbot"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>

      {/* 2. Expandable Chat Window */}
      <div className={`chatbot-window ${isOpen ? 'open' : ''}`}>
        {/* Header */}
        <div className="chatbot-header">
          <div className="chatbot-header-title">
            <Sparkles size={18} className="sparkle-icon" />
            <div>
              <h4>AI Assistant</h4>
              <span className="chatbot-status">Online</span>
            </div>
          </div>
          <button onClick={toggleChat} className="chatbot-close-btn" aria-label="Close Chat">
            <X size={18} />
          </button>
        </div>

        {/* Messages list */}
        <div className="chatbot-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-bubble-wrapper ${msg.sender}`}>
              <div className={`chat-bubble ${msg.isError ? 'error' : ''}`}>
                <div className="chat-bubble-text">{msg.text}</div>
                
                {/* Sourced sections display */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="chat-bubble-sources">
                    <span className="sources-label">Sourced from:</span>
                    <div className="sources-tags">
                      {msg.sources.map((src, i) => (
                        <span key={i} className="source-tag">
                          {src}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing Loading Indicator */}
          {isLoading && (
            <div className="chat-bubble-wrapper bot">
              <div className="chat-bubble loading">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="chatbot-input-form">
          <input
            type="text"
            ref={chatInputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about Kavya's skills, experience, or projects..."
            maxLength={500}
            disabled={isLoading}
            required
          />
          <button type="submit" className="chatbot-send-btn" disabled={!input.trim() || isLoading}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chatbot;
