import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentAcademicPerformance from '../components/StudentAcademicPerformance';
import StudentTechnicalPerformance from '../components/StudentTechnicalPerformance';
import StudentSidebar from '../components/StudentSidebar';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('academic');
  const [studentData, setStudentData] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Get student data from URL params or localStorage
    const pathParts = window.location.pathname.split('/');
    const studentUSN = pathParts[pathParts.length - 1];
    
    if (studentUSN && studentUSN !== 'student') {
      fetchStudentData(studentUSN);
    } else {
      // Check if student is logged in via localStorage
      const loggedInStudent = localStorage.getItem('loggedInStudent');
      if (loggedInStudent) {
        fetchStudentData(loggedInStudent);
      } else {
        navigate('/login');
      }
    }
    setLoading(false);
  }, [navigate]);

  const fetchStudentData = async (usn) => {
    try {
      const response = await fetch(`http://localhost:8000/student/${usn}`);
      if (response.ok) {
        const data = await response.json();
        setStudentData(data);
        setIsAuthenticated(true);
        localStorage.setItem('loggedInStudent', usn);
      } else {
        navigate('/login');
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
      navigate('/login');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('loggedInStudent');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="student-dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (!isAuthenticated || !studentData) {
    return (
      <div className="student-dashboard-error">
        <h2>Access Denied</h2>
        <p>Please login to access your dashboard.</p>
        <button onClick={() => navigate('/login')} className="back-to-login-btn">
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <div className="student-dashboard-container">
      {/* Student Sidebar */}
      <StudentSidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        studentData={studentData}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="student-dashboard-main">
        <div className="student-dashboard-content">
          {activeTab === 'academic' && (
            <StudentAcademicPerformance studentData={studentData} />
          )}
          {activeTab === 'technical' && (
            <StudentTechnicalPerformance studentData={studentData} />
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
