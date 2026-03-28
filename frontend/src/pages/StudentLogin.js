import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './StudentLogin.css';

const StudentLogin = () => {
  const [usn, setUsn] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotUSN, setForgotUSN] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!usn.trim() || !password.trim()) {
      setError('Please enter both USN and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8000/student/login', {
        usn: usn.trim(),
        password: password.trim()
      });
      
      if (response.data.success) {
        // Store login state
        localStorage.setItem('loggedInStudent', usn.trim());
        localStorage.setItem('studentName', response.data.student.name);
        // Navigate to student dashboard
        navigate(`/student/${usn.trim()}`);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        setError('Invalid USN or password');
      } else {
        setError('Error logging in. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotUSN.trim()) {
      setForgotMessage('Please enter your USN');
      return;
    }

    setForgotLoading(true);
    setForgotMessage('');

    try {
      const response = await axios.put('http://localhost:8000/student/update-password', {
        usn: forgotUSN.trim(),
        new_password: newPassword.trim()
      });
      
      if (response.data.success) {
        setForgotMessage('Password updated successfully! You can now login with your new password.');
        setForgotPassword(false);
        setForgotUSN('');
        setNewPassword('');
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setForgotMessage('Student not found. Please check your USN.');
      } else {
        setForgotMessage('Error updating password. Please try again.');
      }
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="student-login-container">
      <div className="student-login-wrapper">
        <div className="student-login-form">
          <div className="login-header">
            <h1>🎓 Student Portal</h1>
            <p>Access your academic performance dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="usn">University Serial Number (USN)</label>
              <input
                type="text"
                id="usn"
                name="usn"
                value={usn}
                onChange={(e) => setUsn(e.target.value.toUpperCase())}
                className="form-input"
                placeholder="Enter your USN (e.g., 4JC21CS001)"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                placeholder="Enter your password"
                required
              />
            </div>

            {error && (
              <div className="message error">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              className="login-btn"
              disabled={loading}
            >
              {loading ? 'Accessing...' : 'Access Dashboard'}
              <span className="btn-glow"></span>
            </button>

            <button 
              type="button"
              className="forgot-password-btn"
              onClick={() => setShowForgotPassword(true)}
            >
              Forgot Password?
            </button>
          </form>

          <div className="login-help">
            <h3>🔍 Login Help</h3>
            <div className="help-items">
              <div className="help-item">
                <span className="help-icon">📝</span>
                <div className="help-text">
                  <h4>USN Format</h4>
                  <p>Enter your complete University Serial Number</p>
                </div>
              </div>
              <div className="help-item">
                <span className="help-icon">🔐</span>
                <div className="help-text">
                  <h4>Secure Access</h4>
                  <p>Your academic data is protected and secure</p>
                </div>
              </div>
              <div className="help-item">
                <span className="help-icon">📊</span>
                <div className="help-text">
                  <h4>Performance Insights</h4>
                  <p>View detailed academic performance analysis</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="student-login-illustration">
          <div className="student-features">
            <div className="student-feature">
              <div className="feature-icon">📚</div>
              <div className="feature-text">
                <h4>Academic Performance</h4>
                <p>Detailed marks & attendance</p>
              </div>
            </div>
            
            <div className="student-feature">
              <div className="feature-icon">🤖</div>
              <div className="feature-text">
                <h4>AI Assistant</h4>
                <p>Personalized study guidance</p>
              </div>
            </div>
            
            <div className="student-feature">
              <div className="feature-icon">📈</div>
              <div className="feature-text">
                <h4>Performance Analytics</h4>
                <p>Visual progress tracking</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="forgot-password-modal">
          <div className="modal-overlay" onClick={() => setShowForgotPassword(false)}></div>
          <div className="modal-content">
            <div className="modal-header">
              <h2>🔑 Reset Password</h2>
              <button 
                className="close-modal-btn"
                onClick={() => setShowForgotPassword(false)}
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleForgotPassword} className="forgot-password-form">
              <div className="form-group">
                <label htmlFor="forgot-usn">University Serial Number (USN)</label>
                <input
                  type="text"
                  id="forgot-usn"
                  value={forgotUSN}
                  onChange={(e) => setForgotUSN(e.target.value.toUpperCase())}
                  className="form-input"
                  placeholder="Enter your USN"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="new-password">New Password</label>
                <input
                  type="password"
                  id="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="form-input"
                  placeholder="Enter new password"
                  required
                />
              </div>

              {forgotMessage && (
                <div className={`message ${forgotMessage.includes('success') ? 'success' : 'error'}`}>
                  {forgotMessage}
                </div>
              )}

              <button 
                type="submit" 
                className="login-btn"
                disabled={forgotLoading}
              >
                {forgotLoading ? 'Updating...' : 'Update Password'}
                <span className="btn-glow"></span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentLogin;
