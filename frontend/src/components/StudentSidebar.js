import React from 'react';
import './StudentSidebar.css';

const StudentSidebar = ({ activeTab, setActiveTab, studentData, onLogout }) => {
  return (
    <div className="student-sidebar">
      <div className="sidebar-header">
        <div className="student-info">
          <div className="student-avatar">
            <span className="avatar-icon">🎓</span>
          </div>
          <div className="student-details">
            <h3>{studentData?.name || 'Student'}</h3>
            <p>{studentData?.usn || 'USN'}</p>
            <span className="student-branch">{studentData?.department || 'Department'}</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <button 
          className={`nav-item ${activeTab === 'academic' ? 'active' : ''}`}
          onClick={() => setActiveTab('academic')}
        >
          <span className="nav-icon">📚</span>
          <span className="nav-text">Academic Performance</span>
        </button>
        
        <button 
          className={`nav-item ${activeTab === 'technical' ? 'active' : ''}`}
          onClick={() => setActiveTab('technical')}
        >
          <span className="nav-icon">💻</span>
          <span className="nav-text">Technical Skills</span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={onLogout}>
          <span className="logout-icon">🚪</span>
          <span className="logout-text">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default StudentSidebar;
