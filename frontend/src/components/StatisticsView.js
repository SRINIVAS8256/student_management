import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './StatisticsView.css';

const StatisticsView = ({ onStatisticsUpdate }) => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await axios.get('http://localhost:8000/statistics');
      setStatistics(response.data);
      
      // Call onStatisticsUpdate if provided
      if (onStatisticsUpdate) {
        onStatisticsUpdate(response.data);
      }
      
      // Generate notifications with student names
      const notifs = [];
      if (response.data.at_risk_details && response.data.at_risk_details.length > 0) {
        response.data.at_risk_details.forEach(student => {
          notifs.push(`${student.name} (${student.usn}) - ${student.issue}`);
        });
      }
      setNotifications(notifs);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const barChartData = statistics && statistics.total_students !== undefined ? [
    { name: 'Total Students', value: statistics.total_students || 0, color: '#FFA94D' },
    { name: 'Low Attendance', value: statistics.low_attendance_count || 0, color: '#ff6b6b' },
    { name: 'Low IA', value: statistics.low_ia_count || 0, color: '#f093fb' },
    { name: 'At Risk', value: statistics.at_risk_students || 0, color: '#FF8C42' },
  ] : [];

  const pieChartData = statistics && statistics.total_students !== undefined ? [
    { name: 'Safe', value: Math.max(0, (statistics.total_students || 0) - (statistics.at_risk_students || 0)), color: '#00b09b' },
    { name: 'At Risk', value: statistics.at_risk_students || 0, color: '#FF8C42' },
    { name: 'Critical', value: Math.max(0, (statistics.low_ia_count || 0) - (statistics.at_risk_students || 0)), color: '#ee5a24' },
  ] : [];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading statistics...</p>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="loading-container">
        <p>No statistics available</p>
      </div>
    );
  }

  return (
    <div className="statistics-container">
      <h1 className="page-title">📊 Statistics Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stats-card">
          <div className="stats-icon">👥</div>
          <div className="stats-content">
            <h3>{statistics.total_students || 0}</h3>
            <p>Total Students</p>
          </div>
        </div>
        
        <div className="stats-card">
          <div className="stats-icon">📈</div>
          <div className="stats-content">
            <h3>{statistics.avg_attendance ? statistics.avg_attendance.toFixed(1) : 0}%</h3>
            <p>Avg Attendance</p>
          </div>
        </div>
        
        <div className="stats-card">
          <div className="stats-icon">⚠️</div>
          <div className="stats-content">
            <h3>{statistics.low_attendance_count || 0}</h3>
            <p>Low Attendance</p>
          </div>
        </div>
        
        <div className="stats-card">
          <div className="stats-icon">📝</div>
          <div className="stats-content">
            <h3>{statistics.low_ia_count || 0}</h3>
            <p>Low IA</p>
          </div>
        </div>
        
        <div className="stats-card">
          <div className="stats-icon">✅</div>
          <div className="stats-content">
            <h3>{statistics.pass_percentage ? statistics.pass_percentage.toFixed(1) : 0}%</h3>
            <p>Pass Rate</p>
          </div>
        </div>
        
        <div className="stats-card">
          <div className="stats-icon">🚨</div>
          <div className="stats-content">
            <h3>{statistics.at_risk_students || 0}</h3>
            <p>At Risk Students</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-row">
        <div className="chart-container">
          <h3>Performance Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barChartData}>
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
              <Bar dataKey="value" fill="#FFA94D" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Risk Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
              >
                {pieChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(0,0,0,0.8)', 
                  border: '1px solid #FF8C42',
                  borderRadius: '12px'
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Notifications Panel */}
      <div className="notifications-panel">
        <h3>🔔 Alerts & Notifications</h3>
        {notifications.length > 0 ? (
          notifications.map((notification, index) => (
            <div key={index} className="notification-item">
              {notification}
            </div>
          ))
        ) : (
          <div className="no-notifications">
            <p>✅ All students are performing well!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatisticsView;
