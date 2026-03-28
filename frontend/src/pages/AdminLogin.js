import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminLogin.css';

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({
    name: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8000/admin/login', credentials);
      if (response.data.success) {
        localStorage.setItem('adminAuthenticated', 'true');
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  const handleBackToLanding = () => {
    navigate('/');
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <button className="back-btn" onClick={handleBackToLanding}>
        ← Back to Home
      </button>

      <div className="admin-login-content">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <h1>Admin Portal</h1>
            <p>Access your CollegeAI management dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="admin-login-form">
            <div className="form-group">
              <label htmlFor="name">Username</label>
              <input
                type="text"
                id="name"
                name="name"
                value={credentials.name}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter admin username"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={credentials.password}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter admin password"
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
              className="admin-login-btn"
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Access Dashboard'}
              <span className="btn-glow"></span>
            </button>
          </form>
        </div>

        <div className="admin-login-illustration">
          <div className="admin-features">
            <div className="admin-feature">
              <div className="feature-icon">🔐</div>
              <div className="feature-text">
                <h4>Secure Access</h4>
                <p>Protected admin dashboard</p>
              </div>
            </div>
            
            <div className="admin-feature">
              <div className="feature-icon">📊</div>
              <div className="feature-text">
                <h4>Analytics</h4>
                <p>Real-time insights</p>
              </div>
            </div>
            
            <div className="admin-feature">
              <div className="feature-icon">⚙️</div>
              <div className="feature-text">
                <h4>Management</h4>
                <p>Complete control</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
