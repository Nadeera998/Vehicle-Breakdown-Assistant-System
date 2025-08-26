import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import Header from './Header';
import '../styles/AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Data states
  const [users, setUsers] = useState([]);
  const [loggedInUsers, setLoggedInUsers] = useState([]);
  const [emergencyRequests, setEmergencyRequests] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [spareParts, setSpareParts] = useState([]);
  
  // Edit states
  const [editingUser, setEditingUser] = useState(null);
  const [editingEmergency, setEditingEmergency] = useState(null);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [editingSparePart, setEditingSparePart] = useState(null);
  
  // Statistics
  const [stats, setStats] = useState({
    totalUsers: 0,
    loggedInUsers: 0,
    vehicleOwners: 0,
    serviceCenters: 0,
    sparePartsShops: 0,
    totalEmergencyRequests: 0,
    pendingEmergencyRequests: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    totalSpareParts: 0,
    lowStockParts: 0
  });

  // Navigation items for sidebar
  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard Overview',
      icon: 'fas fa-tachometer-alt',
      description: 'System overview and quick stats'
    },
    {
      id: 'users',
      label: 'User Management',
      icon: 'fas fa-users',
      description: 'Manage all system users'
    },
    {
      id: 'logged-in-users',
      label: 'Logged-in Users',
      icon: 'fas fa-user-check',
      description: 'View currently logged-in users'
    },
    {
      id: 'emergency',
      label: 'Emergency Requests',
      icon: 'fas fa-exclamation-triangle',
      description: 'Handle emergency assistance requests'
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: 'fas fa-calendar-alt',
      description: 'Manage service appointments'
    },
    {
      id: 'spare-parts',
      label: 'Spare Parts',
      icon: 'fas fa-cogs',
      description: 'Manage spare parts inventory'
    },
    {
      id: 'service-centers',
      label: 'Service Centers',
      icon: 'fas fa-wrench',
      description: 'Manage service center listings'
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      icon: 'fas fa-chart-bar',
      description: 'View system reports and analytics'
    },
    {
      id: 'settings',
      label: 'System Settings',
      icon: 'fas fa-cog',
      description: 'Configure system settings'
    }
  ];

  // Quick action buttons for main dashboard
  const quickActions = [
    {
      label: 'Manage Users',
      icon: 'fas fa-user-plus',
      action: () => setActiveTab('users'),
      color: 'primary',
      count: stats.totalUsers
    },
    {
      label: 'Logged-in Users',
      icon: 'fas fa-user-check',
      action: () => setActiveTab('logged-in-users'),
      color: 'success',
      count: stats.loggedInUsers
    },
    {
      label: 'Emergency Requests',
      icon: 'fas fa-ambulance',
      action: () => setActiveTab('emergency'),
      color: 'danger',
      count: stats.pendingEmergencyRequests
    },
    {
      label: 'Appointments',
      icon: 'fas fa-calendar-check',
      action: () => setActiveTab('appointments'),
      color: 'success',
      count: stats.pendingAppointments
    },
    {
      label: 'Spare Parts',
      icon: 'fas fa-tools',
      action: () => setActiveTab('spare-parts'),
      color: 'info',
      count: stats.lowStockParts
    },
    {
      label: 'Service Centers',
      icon: 'fas fa-store',
      action: () => setActiveTab('service-centers'),
      color: 'warning',
      count: stats.serviceCenters
    },
    {
      label: 'System Reports',
      icon: 'fas fa-file-alt',
      action: () => setActiveTab('reports'),
      color: 'secondary',
      count: 0
    }
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    
    if (!token || userRole !== 'admin') {
      navigate('/login');
      return;
    }
    
    fetchAllData();
    
    // Set up real-time updates for new user registrations
    const interval = setInterval(() => {
      fetchAllData();
    }, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, [navigate]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [usersRes, loggedInUsersRes, emergencyRes, appointmentsRes, sparePartsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/users', { headers }),
        axios.get('http://localhost:5000/api/admin/logged-in-users', { headers }),
        axios.get('http://localhost:5000/api/admin/emergency-requests', { headers }),
        axios.get('http://localhost:5000/api/admin/appointments', { headers }),
        axios.get('http://localhost:5000/api/admin/spare-parts', { headers })
      ]);

      setUsers(usersRes.data);
      setLoggedInUsers(loggedInUsersRes.data);
      setEmergencyRequests(emergencyRes.data);
      setAppointments(appointmentsRes.data);
      setSpareParts(sparePartsRes.data);

      // Calculate statistics with proper role matching
      const userStats = usersRes.data.reduce((acc, user) => {
        acc.totalUsers++;
        switch (user.role) {
          case 'Vehicle Owner':
            acc.vehicleOwners++;
            break;
          case 'Service Center Owner':
            acc.serviceCenters++;
            break;
          case 'Spare Parts Shop Owner':
            acc.sparePartsShops++;
            break;
          default:
            break;
        }
        return acc;
      }, { totalUsers: 0, vehicleOwners: 0, serviceCenters: 0, sparePartsShops: 0 });

      const emergencyStats = emergencyRes.data.reduce((acc, req) => {
        acc.totalEmergencyRequests++;
        if (req.status === 'PENDING' || req.status === 'pending') acc.pendingEmergencyRequests++;
        return acc;
      }, { totalEmergencyRequests: 0, pendingEmergencyRequests: 0 });

      const appointmentStats = appointmentsRes.data.reduce((acc, apt) => {
        acc.totalAppointments++;
        if (apt.status === 'PENDING' || apt.status === 'pending' || !apt.status) acc.pendingAppointments++;
        return acc;
      }, { totalAppointments: 0, pendingAppointments: 0 });

      const sparePartsStats = sparePartsRes.data.reduce((acc, part) => {
        acc.totalSpareParts++;
        if (part.stockQuantity < 10) acc.lowStockParts++;
        return acc;
      }, { totalSpareParts: 0, lowStockParts: 0 });

      setStats({
        ...userStats,
        loggedInUsers: loggedInUsersRes.data.length,
        ...emergencyStats,
        ...appointmentStats,
        ...sparePartsStats
      });

      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 403) {
        navigate('/login');
      }
      setLoading(false);
    }
  };

  // User management functions
  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/admin/users/${editingUser._id}`,
        editingUser,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAllData();
      setEditingUser(null);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchAllData();
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  // Emergency request management functions
  const handleEditEmergency = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/admin/emergency-requests/${editingEmergency._id}`,
        { status: editingEmergency.status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAllData();
      setEditingEmergency(null);
    } catch (error) {
      console.error('Error updating emergency request:', error);
    }
  };

  const handleDeleteEmergency = async (requestId) => {
    if (window.confirm('Are you sure you want to delete this emergency request?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/admin/emergency-requests/${requestId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchAllData();
      } catch (error) {
        console.error('Error deleting emergency request:', error);
      }
    }
  };

  // Appointment management functions
  const handleEditAppointment = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/admin/appointments/${editingAppointment._id}`,
        { status: editingAppointment.status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAllData();
      setEditingAppointment(null);
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/admin/appointments/${appointmentId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchAllData();
      } catch (error) {
        console.error('Error deleting appointment:', error);
      }
    }
  };

  // Spare part management functions
  const handleEditSparePart = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/admin/spare-parts/${editingSparePart._id}`,
        editingSparePart,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAllData();
      setEditingSparePart(null);
    } catch (error) {
      console.error('Error updating spare part:', error);
    }
  };

  const handleDeleteSparePart = async (sparePartId) => {
    if (window.confirm('Are you sure you want to delete this spare part?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/admin/spare-parts/${sparePartId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchAllData();
      } catch (error) {
        console.error('Error deleting spare part:', error);
      }
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        // Call backend logout endpoint
        await axios.post('http://localhost:5000/api/auth/logout', {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local storage and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('userRole');
      navigate('/login');
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard loading-screen">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <section className="dashboard-section">
            <div className="dashboard-header">
              <h1>Admin Dashboard Overview</h1>
              <p>Welcome back! Here's what's happening in your system today.</p>
              <div className="last-updated">
                <i className="fas fa-sync-alt"></i>
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
            
            {/* Quick Actions Grid */}
            <div className="quick-actions">
              <h2>Quick Actions</h2>
              <div className="action-buttons-grid">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    className={`quick-action-btn ${action.color}`}
                    onClick={action.action}
                  >
                    <div className="action-icon">
                      <i className={action.icon}></i>
                    </div>
                    <div className="action-content">
                      <span className="action-label">{action.label}</span>
                      {action.count > 0 && (
                        <span className="action-count">{action.count}</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Statistics Grid */}
            <div className="stats-section">
              <h2>System Statistics</h2>
              <div className="stats-grid">
                <div className="stat-card users">
                  <div className="stat-icon">
                    <i className="fas fa-users"></i>
                  </div>
                  <div className="stat-content">
                    <h3>Total Users</h3>
                    <p className="stat-number">{stats.totalUsers}</p>
                    <div className="stat-breakdown">
                      <div className="breakdown-item">
                        <span className="breakdown-label">Vehicle Owners:</span>
                        <span className="breakdown-value">{stats.vehicleOwners}</span>
                      </div>
                      <div className="breakdown-item">
                        <span className="breakdown-label">Service Centers:</span>
                        <span className="breakdown-value">{stats.serviceCenters}</span>
                      </div>
                      <div className="breakdown-item">
                        <span className="breakdown-label">Spare Parts Shops:</span>
                        <span className="breakdown-value">{stats.sparePartsShops}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="stat-card logged-in-users">
                  <div className="stat-icon">
                    <i className="fas fa-user-check"></i>
                  </div>
                  <div className="stat-content">
                    <h3>Logged-in Users</h3>
                    <p className="stat-number">{stats.loggedInUsers}</p>
                    <div className="stat-breakdown">
                      <div className="breakdown-item online">
                        <span className="breakdown-label">Currently Online:</span>
                        <span className="breakdown-value">{stats.loggedInUsers}</span>
                      </div>
                      <div className="breakdown-item offline">
                        <span className="breakdown-label">Offline:</span>
                        <span className="breakdown-value">{stats.totalUsers - stats.loggedInUsers}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="stat-card emergency">
                  <div className="stat-icon">
                    <i className="fas fa-exclamation-triangle"></i>
                  </div>
                  <div className="stat-content">
                    <h3>Emergency Requests</h3>
                    <p className="stat-number">{stats.totalEmergencyRequests}</p>
                    <div className="stat-breakdown">
                      <div className="breakdown-item pending">
                        <span className="breakdown-label">Pending:</span>
                        <span className="breakdown-value">{stats.pendingEmergencyRequests}</span>
                      </div>
                      <div className="breakdown-item completed">
                        <span className="breakdown-label">Resolved:</span>
                        <span className="breakdown-value">{stats.totalEmergencyRequests - stats.pendingEmergencyRequests}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="stat-card appointments">
                  <div className="stat-icon">
                    <i className="fas fa-calendar-alt"></i>
                  </div>
                  <div className="stat-content">
                    <h3>Appointments</h3>
                    <p className="stat-number">{stats.totalAppointments}</p>
                    <div className="stat-breakdown">
                      <div className="breakdown-item pending">
                        <span className="breakdown-label">Pending:</span>
                        <span className="breakdown-value">{stats.pendingAppointments}</span>
                      </div>
                      <div className="breakdown-item completed">
                        <span className="breakdown-label">Completed:</span>
                        <span className="breakdown-value">{stats.totalAppointments - stats.pendingAppointments}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="stat-card spare-parts">
                  <div className="stat-icon">
                    <i className="fas fa-cogs"></i>
                  </div>
                  <div className="stat-content">
                    <h3>Spare Parts</h3>
                    <p className="stat-number">{stats.totalSpareParts}</p>
                    <div className="stat-breakdown">
                      <div className="breakdown-item low-stock">
                        <span className="breakdown-label">Low Stock:</span>
                        <span className="breakdown-value">{stats.lowStockParts}</span>
                      </div>
                      <div className="breakdown-item in-stock">
                        <span className="breakdown-label">In Stock:</span>
                        <span className="breakdown-value">{stats.totalSpareParts - stats.lowStockParts}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="recent-activity">
              <h2>Recent Activity</h2>
              <div className="activity-grid">
                <div className="activity-card">
                  <div className="activity-header">
                    <h3><i className="fas fa-users"></i> New User Registrations</h3>
                    <button 
                      className="view-all-btn"
                      onClick={() => setActiveTab('users')}
                    >
                      View All Users
                    </button>
                  </div>
                  <ul className="activity-list">
                    {users.slice(0, 5).map(user => (
                      <li key={user._id} className="activity-item">
                        <div className="activity-info">
                          <span className="activity-name">{user.fullName}</span>
                          <span className="activity-role">{user.role}</span>
                        </div>
                        <span className="activity-time">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="activity-card">
                  <div className="activity-header">
                    <h3><i className="fas fa-exclamation-triangle"></i> Recent Emergency Requests</h3>
                    <button 
                      className="view-all-btn"
                      onClick={() => setActiveTab('emergency')}
                    >
                      View All Requests
                    </button>
                  </div>
                  <ul className="activity-list">
                    {emergencyRequests.slice(0, 5).map(request => (
                      <li key={request._id} className="activity-item">
                        <div className="activity-info">
                          <span className="activity-name">{request.userId?.fullName || 'Unknown User'}</span>
                          <span className="activity-location">{request.location}</span>
                        </div>
                        <span className={`activity-status ${request.status?.toLowerCase()}`}>
                          {request.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="activity-card">
                  <div className="activity-header">
                    <h3><i className="fas fa-user-check"></i> Currently Logged-in Users</h3>
                    <button 
                      className="view-all-btn"
                      onClick={() => setActiveTab('logged-in-users')}
                    >
                      View All Online
                    </button>
                  </div>
                  <ul className="activity-list">
                    {loggedInUsers.slice(0, 5).map(user => (
                      <li key={user._id} className="activity-item">
                        <div className="activity-info">
                          <div className="online-user">
                            <i className="fas fa-circle online-indicator"></i>
                            <span className="activity-name">{user.fullName}</span>
                          </div>
                          <span className="activity-role">{user.role}</span>
                        </div>
                        <span className="activity-time">
                          {user.lastLoginAt 
                            ? new Date(user.lastLoginAt).toLocaleTimeString()
                            : 'Unknown'
                          }
                        </span>
                      </li>
                    ))}
                    {loggedInUsers.length === 0 && (
                      <li className="activity-item no-activity">
                        <span className="no-activity-text">No users currently online</span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="activity-card">
                  <div className="activity-header">
                    <h3><i className="fas fa-calendar"></i> Recent Appointments</h3>
                    <button 
                      className="view-all-btn"
                      onClick={() => setActiveTab('appointments')}
                    >
                      View All Appointments
                    </button>
                  </div>
                  <ul className="activity-list">
                    {appointments.slice(0, 5).map(appointment => (
                      <li key={appointment._id} className="activity-item">
                        <div className="activity-info">
                          <span className="activity-name">{appointment.user?.fullName || 'Unknown User'}</span>
                          <span className="activity-service">{appointment.serviceType}</span>
                        </div>
                        <span className={`activity-status ${appointment.status?.toLowerCase() || 'pending'}`}>
                          {appointment.status || 'Pending'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        );

      case 'users':
        return (
          <div className="users-management">
            <div className="table-header">
              <h2>Users Management</h2>
              <div className="filter-options">
                <select onChange={(e) => {
                  // Add filter functionality here
                }}>
                  <option value="">All Users</option>
                  <option value="Vehicle Owner">Vehicle Owners</option>
                  <option value="Service Center Owner">Service Centers</option>
                  <option value="Spare Parts Shop Owner">Spare Parts Shops</option>
                </select>
              </div>
            </div>
            
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Phone</th>
                    <th>Joined Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>{user.fullName}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role-badge ${user.role.replace(' ', '_').toLowerCase()}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{user.phoneNumber}</td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button 
                          onClick={() => setEditingUser(user)}
                          className="edit-btn"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(user._id)}
                          className="delete-btn"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {editingUser && (
              <div className="modal-overlay">
                <div className="modal">
                  <h3>Edit User</h3>
                  <form onSubmit={handleEditUser}>
                    <div className="form-group">
                      <label>Full Name:</label>
                      <input
                        type="text"
                        value={editingUser.fullName}
                        onChange={(e) => setEditingUser({...editingUser, fullName: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone:</label>
                      <input
                        type="tel"
                        value={editingUser.phoneNumber}
                        onChange={(e) => setEditingUser({...editingUser, phoneNumber: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Role:</label>
                      <select
                        value={editingUser.role}
                        onChange={(e) => setEditingUser({...editingUser, role: e.target.value})}
                      >
                        <option value="Vehicle Owner">Vehicle Owner</option>
                        <option value="Service Center Owner">Service Center Owner</option>
                        <option value="Spare Parts Shop Owner">Spare Parts Shop Owner</option>
                      </select>
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="save-btn">Save</button>
                      <button type="button" onClick={() => setEditingUser(null)} className="cancel-btn">Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        );

      case 'logged-in-users':
        return (
          <div className="logged-in-users-management">
            <div className="table-header">
              <h2>Currently Logged-in Users</h2>
              <div className="logged-in-stats">
                <span className="stat-badge online">{stats.loggedInUsers} users online</span>
              </div>
            </div>
            
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Phone</th>
                    <th>Login Time</th>
                    <th>Session Duration</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loggedInUsers.length > 0 ? (
                    loggedInUsers.map(user => (
                      <tr key={user._id}>
                        <td>
                          <div className="user-info">
                            <i className="fas fa-circle online-indicator"></i>
                            {user.fullName}
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`role-badge ${user.role.replace(' ', '_').toLowerCase()}`}>
                            {user.role}
                          </span>
                        </td>
                        <td>{user.phoneNumber}</td>
                        <td>
                          {user.lastLoginAt 
                            ? new Date(user.lastLoginAt).toLocaleString()
                            : 'Unknown'
                          }
                        </td>
                        <td>
                          <span className="session-duration">
                            {user.currentSessionDuration 
                              ? `${Math.floor(user.currentSessionDuration / 60)}h ${user.currentSessionDuration % 60}m`
                              : '0m'
                            }
                          </span>
                        </td>
                        <td>
                          <span className="status-badge online">
                            <i className="fas fa-circle"></i> Online
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="no-data">
                        <div className="empty-state">
                          <i className="fas fa-users-slash"></i>
                          <h3>No users currently logged in</h3>
                          <p>All users are currently offline</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="logged-in-summary">
              <div className="summary-cards">
                <div className="summary-card vehicle-owners">
                  <div className="card-icon">
                    <i className="fas fa-car"></i>
                  </div>
                  <div className="card-content">
                    <h4>Vehicle Owners</h4>
                    <p className="count">
                      {loggedInUsers.filter(user => user.role === 'Vehicle Owner').length}
                    </p>
                  </div>
                </div>
                
                <div className="summary-card service-centers">
                  <div className="card-icon">
                    <i className="fas fa-wrench"></i>
                  </div>
                  <div className="card-content">
                    <h4>Service Centers</h4>
                    <p className="count">
                      {loggedInUsers.filter(user => user.role === 'Service Center Owner').length}
                    </p>
                  </div>
                </div>
                
                <div className="summary-card spare-parts">
                  <div className="card-icon">
                    <i className="fas fa-cogs"></i>
                  </div>
                  <div className="card-content">
                    <h4>Spare Parts Shops</h4>
                    <p className="count">
                      {loggedInUsers.filter(user => user.role === 'Spare Parts Shop Owner').length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'emergency':
        return (
          <div className="emergency-management">
            <div className="table-header">
              <h2>Emergency Requests Management</h2>
            </div>
            
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Location</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Created Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {emergencyRequests.map(request => (
                    <tr key={request._id}>
                      <td>{request.userId?.fullName || 'Unknown User'}</td>
                      <td>{request.location}</td>
                      <td>{request.description}</td>
                      <td>
                        <span className={`status-badge ${request.status?.toLowerCase()}`}>
                          {request.status}
                        </span>
                      </td>
                      <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button 
                          onClick={() => setEditingEmergency(request)}
                          className="edit-btn"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button 
                          onClick={() => handleDeleteEmergency(request._id)}
                          className="delete-btn"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {editingEmergency && (
              <div className="modal-overlay">
                <div className="modal">
                  <h3>Edit Emergency Request</h3>
                  <form onSubmit={handleEditEmergency}>
                    <div className="form-group">
                      <label>Status:</label>
                      <select
                        value={editingEmergency.status}
                        onChange={(e) => setEditingEmergency({...editingEmergency, status: e.target.value})}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="save-btn">Save</button>
                      <button type="button" onClick={() => setEditingEmergency(null)} className="cancel-btn">Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        );

      case 'appointments':
        return (
          <div className="appointments-management">
            <div className="table-header">
              <h2>Appointments Management</h2>
            </div>
            
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Service Type</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(appointment => (
                    <tr key={appointment._id}>
                      <td>{appointment.user?.fullName || 'Unknown User'}</td>
                      <td>{appointment.serviceType}</td>
                      <td>{new Date(appointment.appointmentDate).toLocaleDateString()}</td>
                      <td>{appointment.appointmentTime}</td>
                      <td>
                        <span className={`status-badge ${appointment.status?.toLowerCase() || 'pending'}`}>
                          {appointment.status || 'Pending'}
                        </span>
                      </td>
                      <td>
                        <button 
                          onClick={() => setEditingAppointment(appointment)}
                          className="edit-btn"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button 
                          onClick={() => handleDeleteAppointment(appointment._id)}
                          className="delete-btn"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {editingAppointment && (
              <div className="modal-overlay">
                <div className="modal">
                  <h3>Edit Appointment</h3>
                  <form onSubmit={handleEditAppointment}>
                    <div className="form-group">
                      <label>Status:</label>
                      <select
                        value={editingAppointment.status || 'PENDING'}
                        onChange={(e) => setEditingAppointment({...editingAppointment, status: e.target.value})}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="save-btn">Save</button>
                      <button type="button" onClick={() => setEditingAppointment(null)} className="cancel-btn">Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        );

      case 'spare-parts':
        return (
          <div className="spare-parts-management">
            <div className="table-header">
              <h2>Spare Parts Management</h2>
            </div>
            
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Stock Quantity</th>
                    <th>Category</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {spareParts.map(part => (
                    <tr key={part._id}>
                      <td>{part.name}</td>
                      <td>{part.description}</td>
                      <td>${part.price}</td>
                      <td>
                        <span className={`stock-badge ${part.stockQuantity < 10 ? 'low-stock' : 'in-stock'}`}>
                          {part.stockQuantity}
                        </span>
                      </td>
                      <td>{part.category}</td>
                      <td>
                        <button 
                          onClick={() => setEditingSparePart(part)}
                          className="edit-btn"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button 
                          onClick={() => handleDeleteSparePart(part._id)}
                          className="delete-btn"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {editingSparePart && (
              <div className="modal-overlay">
                <div className="modal">
                  <h3>Edit Spare Part</h3>
                  <form onSubmit={handleEditSparePart}>
                    <div className="form-group">
                      <label>Name:</label>
                      <input
                        type="text"
                        value={editingSparePart.name}
                        onChange={(e) => setEditingSparePart({...editingSparePart, name: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Description:</label>
                      <textarea
                        value={editingSparePart.description}
                        onChange={(e) => setEditingSparePart({...editingSparePart, description: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Price:</label>
                      <input
                        type="number"
                        step="0.01"
                        value={editingSparePart.price}
                        onChange={(e) => setEditingSparePart({...editingSparePart, price: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Stock Quantity:</label>
                      <input
                        type="number"
                        value={editingSparePart.stockQuantity}
                        onChange={(e) => setEditingSparePart({...editingSparePart, stockQuantity: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Category:</label>
                      <input
                        type="text"
                        value={editingSparePart.category}
                        onChange={(e) => setEditingSparePart({...editingSparePart, category: e.target.value})}
                      />
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="save-btn">Save</button>
                      <button type="button" onClick={() => setEditingSparePart(null)} className="cancel-btn">Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        );

      case 'service-centers':
        return (
          <div className="service-centers-management">
            <div className="table-header">
              <h2>Service Centers Management</h2>
            </div>
            <div className="content-placeholder">
              <i className="fas fa-wrench"></i>
              <h3>Service Centers Management</h3>
              <p>Manage service center listings, ratings, and availability</p>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="reports-management">
            <div className="table-header">
              <h2>Reports & Analytics</h2>
            </div>
            <div className="content-placeholder">
              <i className="fas fa-chart-bar"></i>
              <h3>System Reports</h3>
              <p>View detailed analytics and generate reports</p>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="settings-management">
            <div className="table-header">
              <h2>System Settings</h2>
            </div>
            <div className="content-placeholder">
              <i className="fas fa-cog"></i>
              <h3>System Configuration</h3>
              <p>Configure system settings and preferences</p>
            </div>
          </div>
        );

      default:
        return (
          <div className="default-content">
            <h2>Select a section from the sidebar</h2>
            <p>Choose an option from the navigation menu to get started.</p>
          </div>
        );
    }
  };

  return (
    <div className={`admin-dashboard ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        navigationItems={navigationItems}
        activeTab={activeTab}
        onNavigate={(item) => setActiveTab(item.id)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onLogout={handleLogout}
      />
      
      <div className="main-content">
        <Header
          activeTab={activeTab}
          stats={stats}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        <main className="dashboard-main">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;