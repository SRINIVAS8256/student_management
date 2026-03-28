import React from 'react';
import TechnicalSkillsAssistant from './TechnicalSkillsAssistant';
import './StudentTechnicalPerformance.css';

const StudentTechnicalPerformance = ({ studentData }) => {
  return (
    <div className="student-technical-performance">
      <h1 className="page-title">💻 Technical Performance</h1>
      
      <div className="technical-content">
        <div className="coming-soon-card">
          <div className="coming-soon-icon">🚧</div>
          <h2>Technical Skills Development</h2>
          <p>Track and improve your programming, DSA, and technical interview skills.</p>
          <div className="features-preview">
            <h3>Available Features:</h3>
            <ul>
              <li>🤖 AI Technical Assistant</li>
              <li>� DSA Problem Solving</li>
              <li>💻 Programming Fundamentals</li>
              <li>🎯 Interview Preparation</li>
              <li>📚 Learning Roadmaps</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Technical Skills AI Assistant */}
      <TechnicalSkillsAssistant studentData={studentData} />
    </div>
  );
};

export default StudentTechnicalPerformance;
