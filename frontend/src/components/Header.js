import React from 'react';
import '../styles/Header.css';

function Header({ activeTab, stats }) {
  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Dashboard Overview';
      case 'users':
        return 'Users Management';
      case 'emergency':
        return 'Emergency Requests';
      case 'appointments':
        return 'Appointments Management';
      case 'spare-parts':
        return 'Spare Parts Management';
      default:
        return 'Admin Dashboard';
    }
  };

  const getQuickStats = () => {
    switch (activeTab) {
      case 'users':
        return [
          { label: 'Total Users', value: stats.totalUsers || 0, icon: 'fas fa-users' },
          { label: 'Vehicle Owners', value: stats.vehicleOwners || 0, icon: 'fas fa-car' },
          { label: 'Service Centers', value: stats.serviceCenters || 0, icon: 'fas fa-tools' },
          { label: 'Spare Parts Shops', value: stats.sparePartsShops || 0, icon: 'fas fa-store' }
        ];
      case 'emergency':
        return [
          { label: 'Total Requests', value: stats.totalEmergencyRequests || 0, icon: 'fas fa-exclamation-triangle' },
          { label: 'Pending', value: stats.pendingEmergencyRequests || 0, icon: 'fas fa-clock' }
        ];
      case 'appointments':
        return [
          { label: 'Total Appointments', value: stats.totalAppointments || 0, icon: 'fas fa-calendar' },
          { label: 'Pending', value: stats.pendingAppointments || 0, icon: 'fas fa-hourglass-half' }
        ];
      case 'spare-parts':
        return [
          { label: 'Total Parts', value: stats.totalSpareParts || 0, icon: 'fas fa-cogs' },
          { label: 'Low Stock', value: stats.lowStockParts || 0, icon: 'fas fa-exclamation-circle' }
        ];
      default:
        return [
          { label: 'Total Users', value: stats.totalUsers || 0, icon: 'fas fa-users' },
          { label: 'Emergency Requests', value: stats.totalEmergencyRequests || 0, icon: 'fas fa-exclamation-triangle' },
          { label: 'Appointments', value: stats.totalAppointments || 0, icon: 'fas fa-calendar' },
          { label: 'Spare Parts', value: stats.totalSpareParts || 0, icon: 'fas fa-cogs' }
        ];
    }
  };

  return (
    <div className="admin-header">
      <div className="header-top">
        <h1>{getPageTitle()}</h1>
        <div className="header-actions">
          <button className="notification-btn">
            <i className="fas fa-bell"></i>
            <span className="notification-badge">3</span>
          </button>
          <div className="admin-profile">
            <i className="fas fa-user-circle"></i>
            <span>Admin</span>
          </div>
        </div>
      </div>
      
      <div className="quick-stats">
        {getQuickStats().map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon">
              <i className={stat.icon}></i>
            </div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Header;