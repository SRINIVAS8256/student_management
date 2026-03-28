import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import StatisticsView from '../components/StatisticsView';
import AddStudentView from '../components/AddStudentView';
import SearchStudentView from '../components/SearchStudentView';
import AIAssistant from '../components/AIAssistant';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('statistics');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentStatistics, setCurrentStatistics] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const auth = localStorage.getItem('adminAuthenticated');
    if (!auth) {
      navigate('/admin/login');
    } else {
      setIsAuthenticated(true);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminAuthenticated');
    navigate('/admin/login');
  };

  const handleBackToLanding = () => {
    navigate('/');
  };

  if (!isAuthenticated) {
    return null;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'statistics':
        return <StatisticsView onStatisticsUpdate={setCurrentStatistics} />;
      case 'add-student':
        return <AddStudentView />;
      case 'search-student':
        return <SearchStudentView />;
      default:
        return <StatisticsView onStatisticsUpdate={setCurrentStatistics} />;
    }
  };

  return (
    <div className="admin-dashboard-container">
      {/* Top Navigation Bar */}
      <div className="admin-dashboard-header">
        <div className="header-left">
          <button className="back-btn" onClick={handleBackToLanding}>
            ← Back to Home
          </button>
          <div className="brand-section">
            <span className="brand-logo">🎓</span>
            <div className="brand-text">
              <h1>CollegeAI Admin</h1>
              <p>Management Dashboard</p>
            </div>
          </div>
        </div>
        
        <div className="header-right">
          <div className="user-info">
            <div className="user-avatar">👤</div>
            <div className="user-details">
              <span className="user-name">Administrator</span>
              <span className="user-role">System Admin</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
            <span className="logout-icon">→</span>
          </button>
        </div>
      </div>

      {/* Main Dashboard Content */}
      <div className="admin-dashboard-main">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="admin-dashboard-content">
          <div className="content-wrapper">
            {renderContent()}
          </div>
        </div>
      </div>

      {/* AI Assistant */}
      <AIAssistant 
        statistics={currentStatistics}
        onRecommendationGenerated={(recommendation) => {
          console.log('AI Recommendation:', recommendation);
        }}
      />
    </div>
  );
};

export default AdminDashboard;
