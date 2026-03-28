import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './SearchStudentView.css';

const SearchStudentView = () => {
  const [usn, setUsn] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!usn.trim()) {
      setError('Please enter a USN');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`http://localhost:8000/student/${usn.trim()}`);
      if (response.data) {
        // Navigate to student view with the data
        navigate(`/student/${usn.trim()}`);
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setError('Student not found');
      } else {
        setError('Error searching for student');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-student-container">
      <h1 className="page-title">🔍 Student Search</h1>
      
      <div className="glass-card search-card">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-input-group">
            <label htmlFor="usn">Enter Student USN</label>
            <input
              type="text"
              id="usn"
              value={usn}
              onChange={(e) => setUsn(e.target.value.toUpperCase())}
              className="input-field search-input"
              placeholder="e.g., 4JC21CS001"
              required
            />
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <button 
            type="submit" 
            className="gradient-button search-button"
            disabled={loading}
          >
            {loading ? <span className="loading-spinner"></span> : 'Search Student'}
          </button>
        </form>
        
        <div className="search-help">
          <h3>💡 Search Information</h3>
          <div className="help-content">
            <div className="help-item">
              <span className="help-icon">📝</span>
              <div className="help-text">
                <h4>USN Format</h4>
                <p>Enter complete USN (e.g., 4JC21CS001)</p>
              </div>
            </div>
            <div className="help-item">
              <span className="help-icon">🔤</span>
              <div className="help-text">
                <h4>Case Insensitive</h4>
                <p>USN search is not case-sensitive</p>
              </div>
            </div>
            <div className="help-item">
              <span className="help-icon">✅</span>
              <div className="help-text">
                <h4>Database Check</h4>
                <p>Student must exist in the database</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="recent-searches">
        <h3>📋 Quick Actions</h3>
        <div className="quick-actions">
          <button 
            className="quick-action-btn"
            onClick={() => navigate('/admin/dashboard')}
          >
            📊 View Statistics
          </button>
          <button 
            className="quick-action-btn"
            onClick={() => navigate('/admin/dashboard')}
          >
            ➕ Add New Student
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchStudentView;
