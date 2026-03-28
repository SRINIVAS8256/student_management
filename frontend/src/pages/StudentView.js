import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './StudentView.css';

const StudentView = () => {
  const { usn } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [predictions, setPredictions] = useState({ fail: null, package: null });

  useEffect(() => {
    fetchStudentData();
  }, [usn]);

  const fetchStudentData = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/student/${usn}`);
      setStudent(response.data);
    } catch (error) {
      if (error.response?.status === 404) {
        setError('Student not found');
      } else {
        setError('Error fetching student data');
      }
    } finally {
      setLoading(false);
    }
  };

  const predictFailRisk = async () => {
    if (!student) return;
    
    try {
      const response = await axios.post('http://localhost:8000/predict/fail', {
        student_data: {
          attendance_average: student.attendance_average,
          ia_average: student.ia_average
        }
      });
      setPredictions({ ...predictions, fail: response.data });
    } catch (error) {
      console.error('Error predicting fail risk:', error);
    }
  };

  const predictPackage = async () => {
    if (!student) return;
    
    try {
      const response = await axios.post('http://localhost:8000/predict/package', {
        student_data: {
          attendance_average: student.attendance_average,
          ia_average: student.ia_average
        }
      });
      setPredictions({ ...predictions, package: response.data });
    } catch (error) {
      console.error('Error predicting package:', error);
    }
  };

  const getRiskColor = (risk) => {
    switch (risk.toLowerCase()) {
      case 'high': return '#ff6b6b';
      case 'medium': return '#f093fb';
      case 'low': return '#00b09b';
      default: return '#667eea';
    }
  };

  const getPackageColor = (level) => {
    switch (level.toLowerCase()) {
      case 'high': return '#00b09b';
      case 'medium': return '#f093fb';
      case 'low': return '#ff6b6b';
      default: return '#667eea';
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading student data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="glass-card error-card">
          <h2>❌ {error}</h2>
          <button onClick={() => navigate('/admin/dashboard')} className="gradient-button">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!student) {
    return null;
  }

  const iaChartData = student.subjects.map(subject => ({
    name: subject.subject_name,
    IA1: subject.ia1,
    IA2: subject.ia2,
    IA3: subject.ia3,
    Average: ((subject.ia1 + subject.ia2 + subject.ia3) / 3).toFixed(1)
  }));

  const attendanceChartData = student.subjects.map(subject => ({
    name: subject.subject_name,
    Attendance: subject.attendance
  }));

  return (
    <div className="student-view-container">
      <div className="student-header">
        <button onClick={() => navigate('/admin/dashboard')} className="back-button">
          ← Back to Dashboard
        </button>
        <h1 className="page-title">Student Details</h1>
      </div>

      {/* Student Info Card */}
      <div className="glass-card student-info-card">
        <div className="student-header-info">
          <div>
            <h2>{student.name}</h2>
            <p className="usn">{student.usn}</p>
          </div>
          <div className={`risk-indicator ${student.risk_level.toLowerCase()}`}>
            <span className="risk-label">Risk Level</span>
            <span className="risk-value">{student.risk_level}</span>
          </div>
        </div>
        
        <div className="student-details-grid">
          <div className="detail-item">
            <span className="detail-label">Department</span>
            <span className="detail-value">{student.department}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Semester</span>
            <span className="detail-value">{student.semester}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">IA Average</span>
            <span className="detail-value">{student.ia_average}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Attendance Average</span>
            <span className="detail-value">{student.attendance_average}%</span>
          </div>
        </div>
      </div>

      {/* Subjects Table */}
      <div className="glass-card subjects-table-card">
        <h3>📚 Subject Performance</h3>
        <div className="table-container">
          <table className="subjects-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>IA 1</th>
                <th>IA 2</th>
                <th>IA 3</th>
                <th>Assignment</th>
                <th>Attendance</th>
              </tr>
            </thead>
            <tbody>
              {student.subjects.map((subject, index) => (
                <tr key={index}>
                  <td>{subject.subject_name}</td>
                  <td>{subject.ia1}</td>
                  <td>{subject.ia2}</td>
                  <td>{subject.ia3}</td>
                  <td>{subject.assignment}</td>
                  <td>{subject.attendance}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-row">
        <div className="glass-card chart-card">
          <h3>📊 IA Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={iaChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="#fff" angle={-45} textAnchor="end" height={80} />
              <YAxis stroke="#fff" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.8)', 
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px'
                }} 
              />
              <Legend />
              <Bar dataKey="IA1" fill="#667eea" />
              <Bar dataKey="IA2" fill="#764ba2" />
              <Bar dataKey="IA3" fill="#f093fb" />
              <Bar dataKey="Average" fill="#00b09b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card chart-card">
          <h3>📈 Attendance Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={attendanceChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="#fff" angle={-45} textAnchor="end" height={80} />
              <YAxis stroke="#fff" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.8)', 
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px'
                }} 
              />
              <Bar dataKey="Attendance" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ML Predictions */}
      <div className="glass-card predictions-card">
        <h3>🤖 AI Predictions</h3>
        <div className="prediction-buttons">
          <button onClick={predictFailRisk} className="gradient-button prediction-btn">
            🔮 Predict Fail Risk
          </button>
          <button onClick={predictPackage} className="gradient-button prediction-btn">
            💰 Predict Package
          </button>
        </div>
        
        <div className="prediction-results">
          {predictions.fail && (
            <div className="prediction-result" style={{ borderColor: getRiskColor(predictions.fail.risk) }}>
              <h4>Fail Risk Prediction</h4>
              <div className="prediction-content">
                <span className="prediction-level" style={{ color: getRiskColor(predictions.fail.risk) }}>
                  {predictions.fail.risk} RISK
                </span>
                <span className="prediction-probability">
                  Probability: {(predictions.fail.probability * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          )}
          
          {predictions.package && (
            <div className="prediction-result" style={{ borderColor: getPackageColor(predictions.package.package_level) }}>
              <h4>Package Prediction</h4>
              <div className="prediction-content">
                <span className="prediction-level" style={{ color: getPackageColor(predictions.package.package_level) }}>
                  {predictions.package.package_level} PACKAGE
                </span>
                <span className="prediction-probability">
                  Probability: {(predictions.package.probability * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentView;
