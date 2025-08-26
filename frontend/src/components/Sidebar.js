import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Sidebar.css';

function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const menuItems = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      icon: 'fas fa-tachometer-alt',
      path: '/admin-dashboard'
    },
    {
      id: 'users',
      name: 'Users Management',
      icon: 'fas fa-users',
      path: '/admin-dashboard'
    },
    {
      id: 'emergency',
      name: 'Emergency Requests',
      icon: 'fas fa-exclamation-triangle',
      path: '/admin-dashboard'
    },
    {
      id: 'appointments',
      name: 'Appointments',
      icon: 'fas fa-calendar-check',
      path: '/admin-dashboard'
    },
    {
      id: 'spare-parts',
      name: 'Spare Parts',
      icon: 'fas fa-cogs',
      path: '/admin-dashboard'
    },
    {
      id: 'services',
      name: 'Services',
      icon: 'fas fa-wrench',
      path: '/services'
    },
    {
      id: 'shop',
      name: 'Shop Management',
      icon: 'fas fa-store',
      path: '/shop-now'
    },
    {
      id: 'emergency-assistance',
      name: 'Emergency Assistance',
      icon: 'fas fa-ambulance',
      path: '/emergency-assistance'
    },
    {
      id: 'contact',
      name: 'Contact Management',
      icon: 'fas fa-envelope',
      path: '/contact'
    }
  ];

  const handleItemClick = (item) => {
    if (item.id === 'dashboard' || item.id === 'users' || item.id === 'emergency' || 
        item.id === 'appointments' || item.id === 'spare-parts') {
      setActiveTab(item.id);
    } else {
      // For external pages, navigate directly
      window.location.href = item.path;
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2><i className="fas fa-shield-alt"></i> Admin Panel</h2>
      </div>
      
      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleItemClick(item)}
              >
                <i className={item.icon}></i>
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={onLogout}>
          <i className="fas fa-sign-out-alt"></i>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}

export default Sidebar;