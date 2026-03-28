import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './AIAssistant.css';

const AIAssistant = ({ statistics, onRecommendationGenerated }) => {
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
    // Load API key from localStorage
    const savedKey = localStorage.getItem('openai_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
    
    // Add welcome message
    setMessages([{
      type: 'assistant',
      content: "🤖 Hello! I'm your AI Academic Assistant. I can analyze student performance data and provide personalized recommendations to improve pass rates and IA scores. Ask me anything about your students!",
      timestamp: new Date()
    }]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const analyzeStudentData = () => {
    if (!statistics) return "No student data available for analysis.";

    const analysis = `
    Student Performance Analysis:
    - Total Students: ${statistics.total_students || 0}
    - Average Attendance: ${statistics.avg_attendance?.toFixed(1) || 0}%
    - Low Attendance Count: ${statistics.low_attendance_count || 0}
    - Low IA Count: ${statistics.low_ia_count || 0}
    - At Risk Students: ${statistics.at_risk_students || 0}
    - Pass Rate: ${statistics.pass_percentage?.toFixed(1) || 0}%
    `;

    return analysis;
  };

  const generateRecommendations = () => {
    if (!statistics) return [];

    const recommendations = [];

    // Attendance-based recommendations
    if (statistics.avg_attendance < 75) {
      recommendations.push({
        type: 'attendance',
        priority: 'high',
        title: 'Improve Attendance Rates',
        description: 'Consider implementing attendance monitoring systems, regular parent notifications, and engagement programs to boost student presence.',
        actionItems: [
          'Set up automated attendance alerts',
          'Create incentive programs for good attendance',
          'Identify and address transportation barriers',
          'Schedule regular parent-teacher meetings'
        ]
      });
    }

    // IA-based recommendations
    if (statistics.low_ia_count > statistics.total_students * 0.3) {
      recommendations.push({
        type: 'ia_improvement',
        priority: 'high',
        title: 'Enhance Internal Assessment Performance',
        description: 'Many students are struggling with IA scores. Focus on teaching methodologies and assessment strategies.',
        actionItems: [
          'Implement formative assessments',
          'Provide additional study materials',
          'Offer peer tutoring programs',
          'Use interactive teaching methods',
          'Conduct regular progress reviews'
        ]
      });
    }

    // Pass rate recommendations
    if (statistics.pass_percentage < 70) {
      recommendations.push({
        type: 'pass_rate',
        priority: 'critical',
        title: 'Increase Pass Rates',
        description: 'Pass rates need significant improvement. Focus on foundational concepts and exam preparation.',
        actionItems: [
          'Identify weak subject areas',
          'Create targeted study groups',
          'Provide past exam papers for practice',
          'Implement remedial classes',
          'Use visual learning aids'
        ]
      });
    }

    // Risk management
    if (statistics.at_risk_students > 0) {
      recommendations.push({
        type: 'risk_management',
        priority: 'high',
        title: 'At-Risk Student Intervention',
        description: 'Proactive intervention needed for at-risk students to prevent dropouts and failures.',
        actionItems: [
          'Create individual improvement plans',
          'Schedule regular counseling sessions',
          'Monitor progress weekly',
          'Involve parents in intervention',
          'Provide mentorship programs'
        ]
      });
    }

    return recommendations;
  };

  const callOpenAI = async (prompt) => {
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

      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an expert academic advisor AI assistant. Analyze the provided student data and give specific, actionable recommendations to improve pass rates and IA scores. Focus on practical strategies that teachers can implement. Consider the current performance metrics and suggest targeted interventions. Keep responses concise but thorough.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 800, // Reduced from 1000 to avoid rate limits
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 second timeout
      });

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('OpenAI API Error:', error);
      
      // More specific error messages
      if (error.response?.status === 401) {
        throw new Error('Invalid API key. Please check your OpenAI API key.');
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
        throw new Error(error.message || 'Failed to connect to OpenAI API.');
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
        // Use OpenAI API
        const studentData = analyzeStudentData();
        const recommendations = generateRecommendations();
        
        const prompt = `
        ${studentData}
        
        Current Recommendations: ${JSON.stringify(recommendations, null, 2)}
        
        User Question: ${inputMessage}
        
        Please provide detailed, actionable advice based on this student performance data. Focus on practical strategies to improve academic outcomes.
        `;
        
        response = await callOpenAI(prompt);
      } else {
        // Use built-in recommendations
        const recommendations = generateRecommendations();
        response = "Based on the current student data, here are my recommendations:\n\n";
        recommendations.forEach((rec, index) => {
          response += `${index + 1}. **${rec.title}** (Priority: ${rec.priority})\n`;
          response += `${rec.description}\n\n`;
          response += "**Action Items:**\n";
          rec.actionItems.forEach(item => {
            response += `• ${item}\n`;
          });
          response += '\n';
        });
        response += "\n💡 *For more detailed and personalized recommendations, please add your OpenAI API key in the settings.*";
      }

      const assistantMessage = {
        type: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      if (onRecommendationGenerated) {
        onRecommendationGenerated(response);
      }
    } catch (error) {
      console.error('AI Assistant Error:', error);
      
      let errorMessage = '❌ Sorry, I encountered an error. ';
      
      if (error.message.includes('API key is required')) {
        errorMessage += 'Please add your OpenAI API key in settings.';
      } else if (error.message.includes('Invalid API key')) {
        errorMessage += 'The API key appears to be invalid. Please check your OpenAI API key.';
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
      localStorage.setItem('openai_api_key', apiKey.trim());
      setShowApiKeyInput(false);
      
      // Add success message
      const successMessage = {
        type: 'assistant',
        content: '✅ API key saved successfully! You can now ask me questions about student performance.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, successMessage]);
    } else {
      // Add error message
      const errorMessage = {
        type: 'assistant',
        content: '❌ Please enter a valid API key.',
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
      content: "🤖 Conversation cleared. How can I help you with student performance analysis?",
      timestamp: new Date()
    }]);
  };

  return (
    <div className={`ai-assistant ${isOpen ? 'open' : ''}`}>
      <button className="ai-toggle-btn" onClick={toggleChat}>
        <span className="ai-icon">🤖</span>
        <span className="ai-label">AI Assistant</span>
        {messages.length > 1 && <span className="notification-dot"></span>}
      </button>

      <div className="ai-chat-panel">
        <div className="ai-header">
          <div className="ai-title">
            <span className="ai-icon">🤖</span>
            <div className="ai-title-text">
              <h3>Academic AI Assistant</h3>
              <p>Student Performance Analysis & Recommendations</p>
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
                placeholder="Enter OpenAI API Key"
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
                Analyzing student data...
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
              placeholder="Ask about student performance, improvement strategies..."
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
              onClick={() => setInputMessage("How can I improve student pass rates?")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              📈 Improve Pass Rates
            </button>
            <button 
              onClick={() => setInputMessage("What strategies help with low IA scores?")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              📝 Boost IA Scores
            </button>
            <button 
              onClick={() => setInputMessage("How to handle at-risk students?")}
              className="suggestion-btn"
              disabled={countdown > 0}
            >
              🚨 Risk Management
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
