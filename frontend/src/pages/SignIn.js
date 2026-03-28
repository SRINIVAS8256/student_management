import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SignIn.css';

const SignIn = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Simulate authentication (you can integrate with your backend)
      if (formData.username && formData.password) {
        // For demo purposes, accept any non-empty credentials
        setTimeout(() => {
          setMessage('Sign in successful! Redirecting...');
          setTimeout(() => {
            navigate('/dashboard'); // or wherever you want to redirect
          }, 1500);
        }, 1000);
      } else {
        setMessage('Please enter both username and password');
      }
    } catch (error) {
      setMessage('Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setShowForgotPassword(true);
    setMessage('Password reset link sent to your email!');
    setTimeout(() => {
      setShowForgotPassword(false);
      setMessage('');
    }, 3000);
  };

  const handleSignUp = () => {
    navigate('/signup');
  };

  const handleBackToLanding = () => {
    navigate('/');
  };

  return (
    <div className="signin-container">
      <div className="signin-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <div className="signin-content">
        <button className="back-btn" onClick={handleBackToLanding}>
          ← Back to Home
        </button>

        <div className="signin-card">
          <div className="signin-header">
            <h1>Welcome Back</h1>
            <p>Sign in to access your CollegeAI dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="signin-form">
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your password"
                required
              />
            </div>

            {message && (
              <div className={`message ${showForgotPassword ? 'success' : loading ? 'info' : 'error'}`}>
                {message}
              </div>
            )}

            <button 
              type="submit" 
              className="signin-btn"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <span className="btn-glow"></span>
            </button>
          </form>

          <div className="signin-footer">
            <button 
              className="forgot-password-btn"
              onClick={handleForgotPassword}
              disabled={showForgotPassword}
            >
              Forgot Password?
            </button>
            
            <div className="divider">
              <span>or</span>
            </div>
            
            <button className="signup-btn" onClick={handleSignUp}>
              Create New Account
              <span className="btn-glow"></span>
            </button>
          </div>
        </div>

        <div className="signin-illustration">
          <div className="floating-elements">
            <div className="float-element element-1">📊</div>
            <div className="float-element element-2">🎯</div>
            <div className="float-element element-3">📈</div>
            <div className="float-element element-4">🤖</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
