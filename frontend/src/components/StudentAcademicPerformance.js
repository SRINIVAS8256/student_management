import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import StudentAIAssistant from './StudentAIAssistant';
import './StudentAcademicPerformance.css';

const StudentAcademicPerformance = ({ studentData }) => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (studentData && studentData.subjects) {
      setSubjects(studentData.subjects);
      setLoading(false);
    }
  }, [studentData]);

  if (loading) {
    return (
      <div className="academic-performance-loading">
        <div className="loading-spinner"></div>
        <p>Loading your academic performance...</p>
      </div>
    );
  }

  // Calculate performance metrics
  const totalIAMarks = subjects.reduce((sum, subject) => {
    const iaTotal = (subject.ia1 || 0) + (subject.ia2 || 0) + (subject.ia3 || 0) + (subject.assignment || 0);
    return sum + iaTotal;
  }, 0);

  const averageIAMarks = subjects.length > 0 ? (totalIAMarks / subjects.length).toFixed(1) : 0;

  const averageAttendance = subjects.length > 0 
    ? (subjects.reduce((sum, subject) => sum + (subject.attendance || 0), 0) / subjects.length).toFixed(1)
    : 0;

  // Prepare chart data
  const subjectPerformanceData = subjects.map(subject => ({
    name: subject.subject_name,
    IA1: subject.ia1 || 0,
    IA2: subject.ia2 || 0,
    IA3: subject.ia3 || 0,
    Assignment: subject.assignment || 0,
    Attendance: subject.attendance || 0,
    Total: (subject.ia1 || 0) + (subject.ia2 || 0) + (subject.ia3 || 0) + (subject.assignment || 0)
  }));

  const attendanceData = subjects.map(subject => ({
    name: subject.subject_name,
    attendance: subject.attendance || 0,
    marks: (subject.ia1 || 0) + (subject.ia2 || 0) + (subject.ia3 || 0) + (subject.assignment || 0)
  }));

  const performanceDistribution = [
    { name: 'Excellent', value: subjects.filter(s => ((s.ia1 || 0) + (s.ia2 || 0) + (s.ia3 || 0) + (s.assignment || 0)) >= 80).length, color: '#00b09b' },
    { name: 'Good', value: subjects.filter(s => ((s.ia1 || 0) + (s.ia2 || 0) + (s.ia3 || 0) + (s.assignment || 0)) >= 60 && ((s.ia1 || 0) + (s.ia2 || 0) + (s.ia3 || 0) + (s.assignment || 0)) < 80).length, color: '#FFA94D' },
    { name: 'Needs Improvement', value: subjects.filter(s => ((s.ia1 || 0) + (s.ia2 || 0) + (s.ia3 || 0) + (s.assignment || 0)) < 60).length, color: '#ff6b6b' }
  ];

  const COLORS = ['#00b09b', '#FFA94D', '#ff6b6b'];

  return (
    <div className="student-academic-performance">
      {/* Performance Overview Cards */}
      <div className="performance-overview">
        <h1 className="page-title">📚 Academic Performance</h1>
        
        <div className="overview-cards">
          <div className="overview-card">
            <div className="card-icon">📊</div>
            <div className="card-content">
              <h3>Average IA Marks</h3>
              <p className="card-value">{averageIAMarks}</p>
              <span className="card-label">Out of 100</span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon">📅</div>
            <div className="card-content">
              <h3>Average Attendance</h3>
              <p className="card-value">{averageAttendance}%</p>
              <span className="card-label">Overall</span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon">📚</div>
            <div className="card-content">
              <h3>Total Subjects</h3>
              <p className="card-value">{subjects.length}</p>
              <span className="card-label">This Semester</span>
            </div>
          </div>

          <div className="overview-card">
            <div className="card-icon">🎯</div>
            <div className="card-content">
              <h3>Performance Level</h3>
              <p className="card-value">
                {averageIAMarks >= 80 ? 'Excellent' : averageIAMarks >= 60 ? 'Good' : 'Needs Improvement'}
              </p>
              <span className="card-label">Based on IA Scores</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise Performance */}
      <div className="subject-performance">
        <h2>Subject-wise Performance</h2>
        <div className="subject-grid">
          {subjects.map((subject, index) => {
            const totalMarks = (subject.ia1 || 0) + (subject.ia2 || 0) + (subject.ia3 || 0) + (subject.assignment || 0);
            const performanceColor = totalMarks >= 80 ? '#00b09b' : totalMarks >= 60 ? '#FFA94D' : '#ff6b6b';
            
            return (
              <div key={index} className="subject-card">
                <div className="subject-header">
                  <h3>{subject.subject_name}</h3>
                  <div className="performance-indicator" style={{ backgroundColor: performanceColor }}></div>
                </div>
                
                <div className="subject-marks">
                  <div className="mark-item">
                    <span className="mark-label">IA1:</span>
                    <span className="mark-value">{subject.ia1 || 0}</span>
                  </div>
                  <div className="mark-item">
                    <span className="mark-label">IA2:</span>
                    <span className="mark-value">{subject.ia2 || 0}</span>
                  </div>
                  <div className="mark-item">
                    <span className="mark-label">IA3:</span>
                    <span className="mark-value">{subject.ia3 || 0}</span>
                  </div>
                  <div className="mark-item">
                    <span className="mark-label">Assignment:</span>
                    <span className="mark-value">{subject.assignment || 0}</span>
                  </div>
                  <div className="mark-item">
                    <span className="mark-label">Attendance:</span>
                    <span className="mark-value">{subject.attendance || 0}%</span>
                  </div>
                  <div className="mark-item total">
                    <span className="mark-label">Total:</span>
                    <span className="mark-value">{totalMarks}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts Section */}
      <div className="performance-charts">
        <div className="charts-row">
          <div className="chart-container">
            <h3>IA Performance Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subjectPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: '1px solid #FF8C42',
                    borderRadius: '12px'
                  }} 
                />
                <Legend wrapperStyle={{ color: '#fff' }} />
                <Bar dataKey="IA1" fill="#FF8C42" />
                <Bar dataKey="IA2" fill="#FFA94D" />
                <Bar dataKey="IA3" fill="#00b09b" />
                <Bar dataKey="Assignment" fill="#9b59b6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-container">
            <h3>Performance Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={performanceDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {performanceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: '1px solid #FF8C42',
                    borderRadius: '12px'
                  }} 
                />
                <Legend wrapperStyle={{ color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-container">
          <h3>Attendance vs Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.8)', 
                  border: '1px solid #FF8C42',
                  borderRadius: '12px'
                }} 
              />
              <Legend wrapperStyle={{ color: '#fff' }} />
              <Line type="monotone" dataKey="attendance" stroke="#FF8C42" strokeWidth={2} />
              <Line type="monotone" dataKey="marks" stroke="#00b09b" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Student AI Assistant */}
      <StudentAIAssistant studentData={studentData} />
    </div>
  );
};

export default StudentAcademicPerformance;
