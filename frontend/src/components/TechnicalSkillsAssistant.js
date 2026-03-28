import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './TechnicalSkillsAssistant.css';

const TechnicalSkillsAssistant = ({ studentData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [lastRequestTime, setLastRequestTime] = useState(0);
  const [rateLimitReset, setRateLimitReset] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Load Gemini API key from localStorage
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
    
    // Add welcome message
    setMessages([{
      type: 'assistant',
      content: "🤖 Hello! I'm your Technical Skills AI Assistant. I can help you improve your programming skills, DSA problem-solving, computer science fundamentals, and technical interview preparation. Ask me anything about coding, algorithms, or technical concepts!",
      timestamp: new Date()
    }]);
  }, []);

  useEffect(() => {
    // Countdown timer for rate limit
    if (rateLimitReset) {
      const interval = setInterval(() => {
        const timeLeft = Math.ceil((rateLimitReset.getTime() - Date.now()) / 1000);
        if (timeLeft <= 0) {
          setCountdown(0);
          setRateLimitReset(null);
          clearInterval(interval);
        } else {
          setCountdown(timeLeft);
        }
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [rateLimitReset]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const analyzeStudentProfile = () => {
    if (!studentData) return "No student data available for analysis.";

    const department = studentData.department || 'Computer Science';
    const semester = studentData.semester || 1;
    
    const profile = `
    Student Profile Analysis:
    - Department: ${department}
    - Semester: ${semester}
    - Current Academic Performance: Available in academic tab
    
    Technical Focus Areas:
    - Data Structures & Algorithms (DSA)
    - Programming Fundamentals
    - Problem-Solving Skills
    - Interview Preparation
    - Branch-specific technical skills
    
    Learning Path Recommendations:
    - Foundation: Basic programming concepts
    - Intermediate: Data structures and algorithms
    - Advanced: System design and optimization
    - Interview: Technical interview preparation
    `;

    return profile;
  };

  const callGemini = async (prompt) => {
    try {
      // Validate API key
      if (!apiKey || apiKey.trim() === '') {
        throw new Error('API key is required');
      }

      // Check rate limiting - wait at least 2 seconds between requests
      const now = Date.now();
      if (now - lastRequestTime < 2000) {
        const waitTime = 2000 - (now - lastRequestTime);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
      setLastRequestTime(Date.now());

      const studentProfile = analyzeStudentProfile();

      const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey.trim()}`, {
        contents: [{
          parts: [{
            text: `You are an expert technical mentor and coding interview coach. Help students improve their programming skills, DSA problem-solving abilities, and computer science fundamentals. Focus on practical advice, coding best practices, and interview preparation strategies.

${studentProfile}

Student Question: ${prompt}

Provide specific, actionable advice that includes:
1. Technical concepts explanation
2. Coding practice recommendations
3. Problem-solving strategies
4. Interview preparation tips
5. Learning resources and roadmaps
6. Branch-specific technical guidance

Be encouraging and provide step-by-step learning paths. Include code examples when relevant.`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 1,
          topP: 0.8,
          maxOutputTokens: 800,
        }
      }, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      return response.data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error('Gemini API Error:', error);
      
      // More specific error messages
      if (error.response?.status === 400) {
        throw new Error('Invalid API key. Please check your Gemini API key.');
      } else if (error.response?.status === 429) {
        const resetTime = error.response.headers['retry-after'] || 60;
        const resetDate = new Date(Date.now() + (resetTime * 1000));
        setRateLimitReset(resetDate);
        throw new Error(`API rate limit exceeded. Please try again after ${resetTime} seconds.`);
      } else if (error.response?.status === 403) {
        throw new Error('API access forbidden. Check your API key permissions.');
      } else if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        throw new Error('Network error. Please check your internet connection.');
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout. Please try again.');
      } else {
        throw new Error(error.message || 'Failed to connect to Gemini API.');
      }
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      let response;
      
      if (apiKey) {
        // Use Gemini API
        response = await callGemini(inputMessage);
      } else {
        // Use built-in recommendations
        const studentProfile = analyzeStudentProfile();
        response = `Based on your technical profile, here are my recommendations:

${studentProfile}

Technical Skill Development Plan:

🔧 **Programming Fundamentals:**
• Master your primary programming language (Python/Java/C++)
• Practice coding daily (minimum 1 hour)
• Solve beginner-level problems on platforms like LeetCode
• Focus on clean code and best practices

📊 **Data Structures & Algorithms:**
• Start with basic DS: Arrays, Linked Lists, Stacks, Queues
• Progress to Trees, Graphs, Heaps
• Learn fundamental algorithms: Sorting, Searching, Recursion
• Practice 2-3 DSA problems daily
• Analyze time and space complexity

💡 **Problem-Solving Strategies:**
• Understand the problem thoroughly before coding
• Break complex problems into smaller parts
• Think of edge cases and constraints
• Start with brute force, then optimize
• Review and learn from others' solutions

🎯 **Interview Preparation:**
• Practice system design problems
• Learn common interview patterns
• Mock interviews with peers
• Prepare technical explanations for your projects
• Study behavioral interview questions

📚 **Learning Resources:**
• Online courses: Coursera, edX, Udemy
• Practice platforms: LeetCode, HackerRank, Codeforces
• Books: "Cracking the Coding Interview", "Introduction to Algorithms"
• YouTube: Technical channels for visual learning

🚀 **Weekly Progress Goals:**
• Week 1-2: Master basic data structures
• Week 3-4: Learn fundamental algorithms
• Week 5-6: Practice medium-level problems
• Week 7-8: System design basics

💡 *For personalized technical guidance, please add your Gemini API key in settings.*`;
      }

      const assistantMessage = {
        type: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Technical Skills Assistant Error:', error);
      
      let errorMessage = '❌ Sorry, I encountered an error. ';
      
      if (error.message.includes('API key is required')) {
        errorMessage += 'Please add your Gemini API key in settings.';
      } else if (error.message.includes('Invalid API key')) {
        errorMessage += 'The API key appears to be invalid. Please check your Gemini API key.';
      } else if (error.message.includes('rate limit')) {
        if (rateLimitReset) {
          const timeLeft = Math.ceil((rateLimitReset.getTime() - Date.now()) / 1000);
          errorMessage += `API rate limit exceeded. Please wait ${timeLeft} seconds before trying again.`;
        } else {
          errorMessage += 'API rate limit exceeded. Please try again in a few moments.';
        }
      } else if (error.message.includes('Network error')) {
        errorMessage += 'Please check your internet connection and try again.';
      } else if (error.message.includes('access forbidden')) {
        errorMessage += 'API access denied. Please check your API key permissions.';
      } else if (error.message.includes('timeout')) {
        errorMessage += 'Request timed out. Please try again.';
      } else {
        errorMessage += 'Please try again or contact support if issue persists.';
      }
      
      const errorResponse = {
        type: 'assistant',
        content: errorMessage,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const saveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('gemini_api_key', apiKey.trim());
      setShowApiKeyInput(false);
      
      // Add success message
      const successMessage = {
        type: 'assistant',
        content: '✅ Gemini API key saved successfully! You can now ask me personalized technical questions.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, successMessage]);
    } else {
      // Add error message
      const errorMessage = {
        type: 'assistant',
        content: '❌ Please enter a valid Gemini API key.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const clearConversation = () => {
    setMessages([{
      type: 'assistant',
      content: '🤖 Conversation cleared. How can I help you improve your technical skills today?',
      timestamp: new Date()
    }]);
  };

  return (
    <div className={`technical-skills-assistant ${isOpen ? 'open' : ''}`}>
      <button className="ai-toggle-btn" onClick={toggleChat}>
        <span className="ai-icon">💻</span>
        <span className="ai-label">Tech Assistant</span>
        {messages.length > 1 && <span className="notification-dot"></span>}
      </button>

      <div className="ai-chat-panel">
        <div className="ai-header">
          <div className="ai-title">
            <span className="ai-icon">🚀</span>
            <div className="ai-title-text">
              <h3>Technical Skills Assistant</h3>
              <p>DSA, CS Fundamentals & Interview Prep</p>
            </div>
          </div>
          <div className="ai-actions">
            <button className="ai-settings-btn" onClick={() => setShowApiKeyInput(!showApiKeyInput)}>
              ⚙️
              {apiKey && <span className="api-key-indicator active"></span>}
              {!apiKey && <span className="api-key-indicator inactive"></span>}
            </button>
            <button className="ai-clear-btn" onClick={clearConversation}>
              🗑️
            </button>
            <button className="ai-close-btn" onClick={toggleChat}>
              ✕
            </button>
          </div>
        </div>

        {showApiKeyInput && (
          <div className="api-key-input">
            <div className="api-key-form">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter Gemini API Key"
                className="api-key-field"
              />
              <button onClick={saveApiKey} className="api-key-save-btn">
                Save
              </button>
            </div>
          </div>
        )}

        <div className="ai-messages">
          {messages.map((message, index) => (
            <div key={index} className={`message ${message.type}`}>
              <div className="message-content">
                {message.content}
              </div>
              <div className="message-time">
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message assistant">
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                Analyzing your technical query...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="ai-input-area">
          {countdown > 0 && (
            <div className="rate-limit-warning">
              ⏱️ Rate limit active: {countdown}s remaining
            </div>
          )}
          <div className="input-container">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about DSA, algorithms, coding interview prep..."
              className="ai-input"
              disabled={isLoading}
            />
            <button 
              onClick={handleSendMessage} 
              className="ai-send-btn"
              disabled={isLoading || !inputMessage.trim() || countdown > 0}
            >
              {isLoading ? '⏳' : '📤'}
            </button>
          </div>
          <div className="ai-suggestions">
            <button 
              onClick={() => setInputMessage("How can I improve my DSA problem-solving skills?")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              📊 Improve DSA Skills
            </button>
            <button 
              onClick={() => setInputMessage("What are the best coding interview preparation strategies?")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              🎯 Interview Prep
            </button>
            <button 
              onClick={() => setInputMessage("Explain data structures and algorithms roadmap")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              🗺️ Learning Path
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechnicalSkillsAssistant;
