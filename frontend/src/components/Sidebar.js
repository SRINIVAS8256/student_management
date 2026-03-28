import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { 
      id: 'statistics', 
      label: 'Analytics Dashboard', 
      icon: '📊',
      description: 'View statistics and insights'
    },
    { 
      id: 'add-student', 
      label: 'Add Student', 
      icon: '➕',
      description: 'Register new students'
    },
    { 
      id: 'search-student', 
      label: 'Search Students', 
      icon: '🔍',
      description: 'Find and manage students'
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem('adminAuthenticated');
    navigate('/admin/login');
  };

  return (
    <div className="admin-sidebar">
      <nav className="sidebar-nav">
        <div className="nav-section">
          {menuItems.map(item => (
            <div
              key={item.id}
              className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <div className="item-content">
                <span className="sidebar-icon">{item.icon}</span>
                <div className="item-text">
                  <span className="sidebar-label">{item.label}</span>
                  <span className="sidebar-description">{item.description}</span>
                </div>
              </div>
              <div className="item-indicator"></div>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
