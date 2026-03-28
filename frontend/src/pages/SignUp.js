import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SignUp.css';

const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
      setMessage('Please fill in all fields');
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match');
      return false;
    }
    
    if (formData.password.length < 6) {
      setMessage('Password must be at least 6 characters');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setMessage('Please enter a valid email address');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setMessage('');

    try {
      // Simulate API call
      setTimeout(() => {
        setMessage('Account created successfully! Redirecting to sign in...');
        setTimeout(() => {
          navigate('/signin');
        }, 2000);
      }, 1500);
    } catch (error) {
      setMessage('Account creation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToSignIn = () => {
    navigate('/signin');
  };

  const handleBackToLanding = () => {
    navigate('/');
  };

  return (
    <div className="signup-container">
      <div className="signup-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <div className="signup-content">
        <button className="back-btn" onClick={handleBackToLanding}>
          ← Back to Home
        </button>

        <div className="signup-card">
          <div className="signup-header">
            <h1>Create Account</h1>
            <p>Join CollegeAI and transform your educational experience</p>
          </div>

          <form onSubmit={handleSubmit} className="signup-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="fullName">Full Name</label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Enter your full name"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Choose a username"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Create a password"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Confirm your password"
                  required
                />
              </div>
            </div>

            {message && (
              <div className={`message ${loading ? 'info' : message.includes('success') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}

            <button 
              type="submit" 
              className="signup-btn"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
              <span className="btn-glow"></span>
            </button>
          </form>

          <div className="signup-footer">
            <p>Already have an account?</p>
            <button className="signin-link-btn" onClick={handleBackToSignIn}>
              Sign In
              <span className="btn-glow"></span>
            </button>
          </div>
        </div>

        <div className="signup-illustration">
          <div className="feature-highlights">
            <div className="highlight-item">
              <div className="highlight-icon">🚀</div>
              <div className="highlight-text">
                <h4>Fast Setup</h4>
                <p>Get started in minutes</p>
              </div>
            </div>
            
            <div className="highlight-item">
              <div className="highlight-icon">🔒</div>
              <div className="highlight-text">
                <h4>Secure</h4>
                <p>Enterprise-grade security</p>
              </div>
            </div>
            
            <div className="highlight-item">
              <div className="highlight-icon">📊</div>
              <div className="highlight-text">
                <h4>Powerful Analytics</h4>
                <p>Advanced insights</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
