import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './StudentAIAssistant.css';

const StudentAIAssistant = ({ studentData }) => {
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
      content: "🤖 Hello! I'm your Academic AI Assistant. I can help you improve your academic performance, study strategies, and career guidance based on your current marks and attendance. Ask me anything about your studies!",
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

  const analyzeStudentPerformance = () => {
    if (!studentData || !studentData.subjects) return "No student data available for analysis.";

    const subjects = studentData.subjects;
    const totalSubjects = subjects.length;
    const averageAttendance = subjects.reduce((sum, s) => sum + (s.attendance || 0), 0) / totalSubjects;
    const averageIAMarks = subjects.reduce((sum, s) => {
      const total = (s.ia1 || 0) + (s.ia2 || 0) + (s.ia3 || 0) + (s.assignment || 0);
      return sum + total;
    }, 0) / totalSubjects;

    const weakSubjects = subjects.filter(s => {
      const total = (s.ia1 || 0) + (s.ia2 || 0) + (s.ia3 || 0) + (s.assignment || 0);
      return total < 60;
    });

    const strongSubjects = subjects.filter(s => {
      const total = (s.ia1 || 0) + (s.ia2 || 0) + (s.ia3 || 0) + (s.assignment || 0);
      return total >= 80;
    });

    const analysis = `
    Student Performance Analysis for ${studentData.name} (${studentData.usn}):
    
    Academic Summary:
    - Total Subjects: ${totalSubjects}
    - Average IA Marks: ${averageIAMarks.toFixed(1)}/100
    - Average Attendance: ${averageAttendance.toFixed(1)}%
    - Strong Subjects (${strongSubjects.length}): ${strongSubjects.map(s => s.subject_name).join(', ')}
    - Weak Subjects (${weakSubjects.length}): ${weakSubjects.map(s => s.subject_name).join(', ')}
    
    Performance Level: ${averageIAMarks >= 80 ? 'Excellent' : averageIAMarks >= 60 ? 'Good' : 'Needs Improvement'}
    Attendance Status: ${averageAttendance >= 75 ? 'Good' : 'Needs Attention'}
    `;

    return analysis;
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

      const studentAnalysis = analyzeStudentPerformance();

      const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey.trim()}`, {
        contents: [{
          parts: [{
            text: `You are an expert academic advisor AI assistant for students. Analyze the provided student data and give personalized, actionable recommendations to improve academic performance, study habits, and career guidance. Focus on practical strategies that students can implement immediately. Consider the current performance metrics and suggest targeted improvements.

${studentAnalysis}

Student Question: ${prompt}

Provide specific, encouraging, and actionable advice in a friendly tone. Include study tips, time management strategies, and subject-specific recommendations if relevant.`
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
        const studentAnalysis = analyzeStudentPerformance();
        response = `Based on your academic performance, here are my recommendations:

${studentAnalysis}

Personalized Study Tips:
• Focus on improving your weak subjects through consistent practice
• Maintain good attendance - it significantly impacts your performance
• Create a study schedule that balances all subjects
• Use active learning techniques like practice problems and group study
• Take regular breaks to maintain focus
• Review IA materials thoroughly before exams

Time Management:
• Allocate more time to subjects where you're struggling
• Use the Pomodoro technique for better focus
• Start assignments early to avoid last-minute stress
• Join study groups for difficult subjects

Remember: Consistency is key to academic success! 📚✨

💡 *For more personalized recommendations, please add your Gemini API key in settings.*`;
      }

      const assistantMessage = {
        type: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Student AI Assistant Error:', error);
      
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
        errorMessage += 'Please try again or contact support if the issue persists.';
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
        content: '✅ Gemini API key saved successfully! You can now ask me personalized questions about your academic performance.',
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
      content: '🤖 Conversation cleared. How can I help you improve your academic performance today?',
      timestamp: new Date()
    }]);
  };

  return (
    <div className={`student-ai-assistant ${isOpen ? 'open' : ''}`}>
      <button className="ai-toggle-btn" onClick={toggleChat}>
        <span className="ai-icon">🤖</span>
        <span className="ai-label">Study Assistant</span>
        {messages.length > 1 && <span className="notification-dot"></span>}
      </button>

      <div className="ai-chat-panel">
        <div className="ai-header">
          <div className="ai-title">
            <span className="ai-icon">🎓</span>
            <div className="ai-title-text">
              <h3>Academic AI Assistant</h3>
              <p>Personalized Study Guidance & Performance Tips</p>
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
                Analyzing your performance...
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
              placeholder="Ask about study strategies, exam prep, career guidance..."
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
              onClick={() => setInputMessage("How can I improve my weak subjects?")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              📚 Improve Weak Subjects
            </button>
            <button 
              onClick={() => setInputMessage("What are the best study techniques for exams?")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              📝 Exam Preparation Tips
            </button>
            <button 
              onClick={() => setInputMessage("How to create an effective study schedule?")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              ⏰ Time Management
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAIAssistant;
