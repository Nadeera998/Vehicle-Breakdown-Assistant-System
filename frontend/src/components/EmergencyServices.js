import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/EmergencyServices.css';
import { AppointmentContext } from '../App';
import { useContext } from 'react';

function ServiceCenterHome() {
  const [emergencyRequests, setEmergencyRequests] = useState([]);
  const { appointments } = useContext(AppointmentContext);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const [allAppointments, setAllAppointments] = useState([]);
  
  // Message modal state
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [messageSubmitting, setMessageSubmitting] = useState(false);

  // Reports state
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [reportData, setReportData] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportType, setReportType] = useState('emergency');

  useEffect(() => {
    fetchEmergencyRequests();
    fetchAllAppointments();
    
    // Set up polling for real-time updates every 10 seconds
    const emergencyInterval = setInterval(fetchEmergencyRequests, 10000);
    const appointmentInterval = setInterval(fetchAllAppointments, 10000);
    
    // Cleanup intervals on component unmount
    return () => {
      clearInterval(emergencyInterval);
      clearInterval(appointmentInterval);
    };
  }, []);

  useEffect(() => {
    fetchAllAppointments();
  }, [appointments]);

  const fetchEmergencyRequests = async (showRefreshing = false) => {
    try {
      if (showRefreshing) {
        setRefreshing(true);
      }
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/emergency/all-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEmergencyRequests(response.data);
      setLoading(false);
      setRefreshing(false);
    } catch (error) {
      console.error('Error fetching emergency requests:', error);
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchAllAppointments = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/appointments');
      setAllAppointments(res.data);
    } catch (err) {
      setAllAppointments([]);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/emergency/requests/${requestId}/status`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      // Refresh requests after update
      fetchEmergencyRequests();
    } catch (error) {
      console.error('Error updating request status:', error);
      alert('Failed to update request status');
    }
  };

  const handleAcceptAppointment = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/appointments/${id}/status`, { status: 'ACCEPTED' });
      fetchAllAppointments();
    } catch (err) {
      alert('Failed to accept appointment');
    }
  };

  const handleRejectAppointment = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/appointments/${id}/status`, { status: 'REJECTED' });
      fetchAllAppointments();
    } catch (err) {
      alert('Failed to reject appointment');
    }
  };

  const handleDeleteAppointment = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/appointments/${id}`);
      setAllAppointments(prev => prev.filter(app => app._id !== id));
    } catch (err) {
      alert('Failed to delete appointment');
    }
  };

  const handleDeleteEmergencyRequest = async (requestId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `http://localhost:5000/api/emergency/requests/${requestId}/service-center`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      // Refresh requests after deletion
      fetchEmergencyRequests();
      alert('Emergency request deleted successfully');
    } catch (error) {
      console.error('Error deleting emergency request:', error);
      alert('Failed to delete emergency request');
    }
  };

  const handleMessageAppointment = async (appointmentId) => {
    const appointment = allAppointments.find(app => app._id === appointmentId);
    if (appointment) {
      setSelectedAppointment(appointment);
      setShowMessageModal(true);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedAppointment) return;
    
    try {
      setMessageSubmitting(true);
      
      // Create message object
      const message = {
        id: Date.now(),
        appointmentId: selectedAppointment._id,
        appointmentCenter: selectedAppointment.center,
        appointmentDate: selectedAppointment.date,
        appointmentTime: selectedAppointment.time,
        appointmentServiceType: selectedAppointment.serviceType,
        message: messageText,
        sender: 'service-center',
        timestamp: new Date().toISOString(),
        status: 'sent'
      };
      
      // Save to localStorage for persistence
      const existingMessages = JSON.parse(localStorage.getItem('appointment_messages') || '[]');
      existingMessages.push(message);
      localStorage.setItem('appointment_messages', JSON.stringify(existingMessages));
      
      // Clear form and close modal
      setMessageText('');
      setShowMessageModal(false);
      setSelectedAppointment(null);
      
      alert('Message sent successfully!');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setMessageSubmitting(false);
    }
  };

  // Reports functions
  const generateReport = async () => {
    setGeneratingReport(true);
    try {
      const [year, month] = selectedMonth.split('-');
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      
      let report = {
        month: selectedMonth,
        period: `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`,
        generatedAt: new Date().toLocaleString(),
        emergencyRequests: [],
        appointments: [],
        summary: {}
      };

      // Filter emergency requests for selected month
      const monthEmergencyRequests = emergencyRequests.filter(req => {
        const requestDate = new Date(req.createdAt);
        return requestDate >= startDate && requestDate <= endDate;
      });

      // Filter appointments for selected month
      const monthAppointments = allAppointments.filter(app => {
        const appointmentDate = new Date(app.date);
        return appointmentDate >= startDate && appointmentDate <= endDate;
      });

      if (reportType === 'emergency') {
        report.emergencyRequests = monthEmergencyRequests;
        report.summary = {
          totalRequests: monthEmergencyRequests.length,
          pendingRequests: monthEmergencyRequests.filter(req => req.status === 'PENDING').length,
          acceptedRequests: monthEmergencyRequests.filter(req => req.status === 'ACCEPTED').length,
          rejectedRequests: monthEmergencyRequests.filter(req => req.status === 'REJECTED').length
        };
      } else if (reportType === 'appointments') {
        report.appointments = monthAppointments;
        report.summary = {
          totalAppointments: monthAppointments.length,
          pendingAppointments: monthAppointments.filter(app => !app.status || app.status === 'PENDING').length,
          acceptedAppointments: monthAppointments.filter(app => app.status === 'ACCEPTED').length,
          rejectedAppointments: monthAppointments.filter(app => app.status === 'REJECTED').length
        };
      } else if (reportType === 'comprehensive') {
        report.emergencyRequests = monthEmergencyRequests;
        report.appointments = monthAppointments;
        report.summary = {
          totalRequests: monthEmergencyRequests.length,
          totalAppointments: monthAppointments.length,
          emergencySummary: {
            pending: monthEmergencyRequests.filter(req => req.status === 'PENDING').length,
            accepted: monthEmergencyRequests.filter(req => req.status === 'ACCEPTED').length,
            rejected: monthEmergencyRequests.filter(req => req.status === 'REJECTED').length
          },
          appointmentSummary: {
            pending: monthAppointments.filter(app => !app.status || app.status === 'PENDING').length,
            accepted: monthAppointments.filter(app => app.status === 'ACCEPTED').length,
            rejected: monthAppointments.filter(app => app.status === 'REJECTED').length
          }
        };
      }

      setReportData(report);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report');
    } finally {
      setGeneratingReport(false);
    }
  };

  const getTopBreakdownTypes = (requests) => {
    const breakdownCounts = {};
    requests.forEach(req => {
      breakdownCounts[req.breakdownType] = (breakdownCounts[req.breakdownType] || 0) + 1;
    });
    return Object.entries(breakdownCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([type, count]) => ({ type, count }));
  };

  const getTopVehicleMakes = (requests) => {
    const makeCounts = {};
    requests.forEach(req => {
      if (req.vehicleMake) {
        makeCounts[req.vehicleMake] = (makeCounts[req.vehicleMake] || 0) + 1;
      }
    });
    return Object.entries(makeCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([make, count]) => ({ make, count }));
  };

  const getTopServiceTypes = (appointments) => {
    const serviceCounts = {};
    appointments.forEach(app => {
      serviceCounts[app.serviceType] = (serviceCounts[app.serviceType] || 0) + 1;
    });
    return Object.entries(serviceCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([type, count]) => ({ type, count }));
  };

  const getTopServiceCenters = (appointments) => {
    const centerCounts = {};
    appointments.forEach(app => {
      centerCounts[app.center] = (centerCounts[app.center] || 0) + 1;
    });
    return Object.entries(centerCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([center, count]) => ({ center, count }));
  };

  const downloadReport = () => {
    if (!reportData) return;
    
    const reportContent = generateReportContent(reportData);
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RoadGuard_Report_${reportData.month}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const generateReportContent = (data) => {
    let content = `RoadGuard Service Center Report\n`;
    content += `Generated on: ${data.generatedAt}\n`;
    content += `Period: ${data.period}\n`;
    content += `Report Type: ${reportType.charAt(0).toUpperCase() + reportType.slice(1)}\n`;
    content += `\n${'='.repeat(50)}\n\n`;
    
    if (data.summary) {
      content += `SUMMARY\n`;
      content += `${'-'.repeat(20)}\n`;
      
      Object.entries(data.summary).forEach(([key, value]) => {
        if (typeof value === 'object') {
          content += `${key.charAt(0).toUpperCase() + key.slice(1)}:\n`;
          Object.entries(value).forEach(([subKey, subValue]) => {
            content += `  ${subKey.charAt(0).toUpperCase() + subKey.slice(1)}: ${subValue}\n`;
          });
        } else {
          content += `${key.charAt(0).toUpperCase() + key.slice(1)}: ${value}\n`;
        }
      });
    }
    
    if (data.emergencyRequests && data.emergencyRequests.length > 0) {
      content += `\nEMERGENCY REQUESTS\n`;
      content += `${'-'.repeat(20)}\n`;
      data.emergencyRequests.forEach((req, index) => {
        content += `${index + 1}. Request #${req._id.slice(-4)}\n`;
        content += `   Status: ${req.status}\n`;
        content += `   Location: ${req.location}\n`;
        content += `   Vehicle: ${req.vehicleMake} ${req.vehicleModel} (${req.vehicleYear})\n`;
        content += `   Issue: ${req.breakdownType}\n`;
        content += `   Time: ${new Date(req.createdAt).toLocaleString()}\n\n`;
      });
    }
    
    if (data.appointments && data.appointments.length > 0) {
      content += `\nAPPOINTMENTS\n`;
      content += `${'-'.repeat(20)}\n`;
      data.appointments.forEach((app, index) => {
        content += `${index + 1}. Service Center: ${app.center}\n`;
        content += `   Date: ${app.date} at ${app.time}\n`;
        content += `   Service: ${app.serviceType}\n`;
        content += `   Status: ${app.status || 'PENDING'}\n\n`;
      });
    }
    
    return content;
  };

  return (
    <div className="service-center-page">
      {/* Header */}
      <header>
        <nav>
          <div className="logo">
            <h1>RoadGuard</h1>
          </div>
          <ul className="nav-menu">
            <li className={activeTab === 'dashboard' ? 'active' : ''} 
                onClick={() => setActiveTab('dashboard')}>Home</li>
            <li className={activeTab === 'profile' ? 'active' : ''} 
                onClick={() => setActiveTab('profile')}>
              <Link to="/service-appointments" style={{ color: 'inherit', textDecoration: 'none' }}>Profile</Link>
            </li>
            <li className={activeTab === 'inventory' ? 'active' : ''} 
                onClick={() => setActiveTab('inventory')}>Inventory</li>
            <li className={activeTab === 'reports' ? 'active' : ''} 
                onClick={() => setActiveTab('reports')}>Reports</li>
          </ul>
          <div className="nav-buttons">
            <Link to="/shop-now" className="shop-btn">
              <i className="fas fa-shopping-cart"></i>
              Shop
            </Link>
            <div className="notifications">
              <i className="fas fa-bell"></i>
              <span className="notification-badge">
                {emergencyRequests.filter(req => req.status === 'PENDING').length}
              </span>
            </div>
            <Link to="/login" className="logout-btn">
              <i className="fas fa-sign-out-alt"></i>
              Logout
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome to RoadGuard</h1>
          <p>Handle emergency requests, track appointments, and manage inventory all in one place</p>
        </div>
      </section>

      <main className="dashboard-container">
        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <i className="fas fa-car-crash"></i>
            <div className="stat-info">
              <h3>Emergency Requests</h3>
              <p className="stat-number">{emergencyRequests.filter(req => req.status === 'PENDING').length}</p>
              <p className="stat-label">Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <i className="fas fa-calendar-check"></i>
            <div className="stat-info">
              <h3>Total Appointments</h3>
              <p className="stat-number">{allAppointments.length}</p>
              <p className="stat-label">Booked</p>
            </div>
          </div>
          <div className="stat-card">
            <i className="fas fa-tools"></i>
            <div className="stat-info">
              <h3>Active Services</h3>
              <p className="stat-number">0</p>
              <p className="stat-label">In Progress</p>
            </div>
          </div>
          <div className="stat-card">
            <i className="fas fa-star"></i>
            <div className="stat-info">
              <h3>Rating</h3>
              <p className="stat-number">4.9</p>
              <p className="stat-label">Average</p>
            </div>
          </div>
        </div>

        {/* Emergency Requests Section */}
        <section className="emergency-requests">
          <div className="section-header">
            <h2>Emergency Requests</h2>
            <div className="header-actions">
              <button 
                className="refresh-btn"
                onClick={() => fetchEmergencyRequests(true)}
                title="Refresh emergency requests"
                disabled={refreshing}
              >
                <i className={`fas fa-sync-alt ${refreshing ? 'fa-spin' : ''}`}></i> 
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </button>
              <button className="view-all-btn">View All</button>
            </div>
          </div>
          <div className="requests-grid">
            {loading ? (
              <div className="loading-container">
                <i className="fas fa-spinner fa-spin"></i>
                <p>Loading emergency requests...</p>
              </div>
            ) : emergencyRequests.length === 0 ? (
              <div className="no-requests">
                <i className="fas fa-car-crash"></i>
                <p>No emergency requests found.</p>
              </div>
            ) : (
              emergencyRequests.map((request) => (
              <div key={request._id} className="request-card">
                <div className="request-header">
                  <h3>Request #{request._id.slice(-4)}</h3>
                  <span className={`status ${request.status.toLowerCase()}`}>
                    {request.status}
                  </span>
                </div>
                <div className="request-details">
                  {request.name ? (
                    <p><strong>Name:</strong> {request.name}</p>
                  ) : (
                    <p><strong>Name:</strong> <span style={{color: '#999', fontStyle: 'italic'}}>Not provided</span></p>
                  )}
                  {request.phoneNumber ? (
                    <p><strong>Phone:</strong> {request.phoneNumber}</p>
                  ) : (
                    <p><strong>Phone:</strong> <span style={{color: '#999', fontStyle: 'italic'}}>Not provided</span></p>
                  )}
                  <p><strong>Location:</strong> {request.location}</p>
                  <p><strong>Vehicle:</strong> {request.vehicleMake} {request.vehicleModel} ({request.vehicleYear})</p>
                  <p><strong>Color:</strong> {request.vehicleColor}</p>
                  <p><strong>Issue:</strong> {request.breakdownType}</p>
                  {request.notes && <p><strong>Notes:</strong> {request.notes}</p>}
                  <p><strong>Time:</strong> {new Date(request.createdAt).toLocaleString()}</p>
                </div>
                <div className="request-actions">
                  {request.status === 'PENDING' && (
                    <>
                      <button 
                        className="accept-btn"
                        onClick={() => handleStatusUpdate(request._id, 'ACCEPTED')}
                      >
                        <i className="fas fa-check"></i> Accept
                      </button>
                      <button 
                        className="reject-btn"
                        onClick={() => handleStatusUpdate(request._id, 'REJECTED')}
                      >
                        <i className="fas fa-times"></i> Reject
                      </button>
                    </>
                  )}
                  <button 
                    className="delete-btn"
                    onClick={() => handleDeleteEmergencyRequest(request._id)}
                    style={{ marginLeft: '10px' }}
                  >
                    <i className="fas fa-trash"></i> Delete
                  </button>
                </div>
              </div>
            ))
            )}
          </div>
        </section>

        {/* Service Booking Requests Section */}
        <section className="service-booking-requests">
          <div className="section-header">
            <h2>All Service Booking Requests</h2>
            <div className="appointment-stats">
              <span className="stat-badge pending">
                Pending: {allAppointments.filter(app => !app.status || app.status === 'PENDING').length}
              </span>
              <span className="stat-badge accepted">
                Accepted: {allAppointments.filter(app => app.status === 'ACCEPTED').length}
              </span>
              <span className="stat-badge rejected">
                Rejected: {allAppointments.filter(app => app.status === 'REJECTED').length}
              </span>
            </div>
          </div>
          <div className="appointments-table">
            {allAppointments.length === 0 ? (
              <div className="no-appointments">
                <i className="fas fa-calendar-times"></i>
                <p>No service booking requests found.</p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th>Service Center</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Service Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allAppointments.map((app, idx) => (
                    <tr key={app._id || idx} className={`appointment-row ${app.status?.toLowerCase() || 'pending'}`}>
                      <td>{app.center}</td>
                      <td>{app.date}</td>
                      <td>{app.time}</td>
                      <td>{app.serviceType}</td>
                      <td>
                        <span className={`status-badge ${app.status?.toLowerCase() || 'pending'}`}>
                          {app.status || 'PENDING'}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="message-btn" 
                          onClick={() => handleMessageAppointment(app._id)}
                          title="Send message"
                        >
                          <i className="fas fa-envelope"></i>
                        </button>
                        {app.status !== 'ACCEPTED' && app.status !== 'REJECTED' && (
                          <button className="accept-btn" onClick={() => handleAcceptAppointment(app._id)}>
                            <i className="fas fa-check"></i> Accept
                          </button>
                        )}
                        {app.status !== 'REJECTED' && app.status !== 'ACCEPTED' && (
                          <button className="reject-btn" onClick={() => handleRejectAppointment(app._id)}>
                            <i className="fas fa-times"></i> Reject
                          </button>
                        )}
                        <button className="delete-btn" onClick={() => handleDeleteAppointment(app._id)}>
                          <i className="fas fa-trash"></i> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Recent Reviews */}
        <section className="reviews">
          <div className="section-header">
            <h2>Recent Reviews</h2>
            <button className="view-all-btn">View All Reviews</button>
          </div>
          <div className="reviews-grid">
            {/* Add review cards here */}
          </div>
        </section>

        {/* Reports Section */}
        {activeTab === 'reports' && (
          <section className="reports-section">
            <div className="section-header">
              <h2>Generate Reports</h2>
              <p>Create detailed reports for emergency requests and appointments</p>
            </div>
            
            <div className="report-controls">
              <div className="report-filters">
                <div className="filter-group">
                  <label htmlFor="reportType">Report Type:</label>
                  <select 
                    id="reportType"
                    value={reportType} 
                    onChange={(e) => setReportType(e.target.value)}
                  >
                    <option value="emergency">Emergency Requests</option>
                    <option value="appointments">Service Appointments</option>
                    <option value="comprehensive">Comprehensive Report</option>
                  </select>
                </div>
                
                <div className="filter-group">
                  <label htmlFor="selectedMonth">Month:</label>
                  <input
                    type="month"
                    id="selectedMonth"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                  />
                </div>
                
                <button 
                  className="generate-report-btn"
                  onClick={generateReport}
                  disabled={generatingReport}
                >
                  <i className={`fas ${generatingReport ? 'fa-spinner fa-spin' : 'fa-chart-bar'}`}></i>
                  {generatingReport ? 'Generating...' : 'Generate Report'}
                </button>
              </div>
            </div>

            {reportData && (
              <div className="report-display">
                <div className="report-header">
                  <h3>Report for {reportData.month}</h3>
                  <div className="report-actions">
                    <button className="download-report-btn" onClick={downloadReport}>
                      <i className="fas fa-download"></i> Download Report
                    </button>
                  </div>
                </div>
                
                <div className="report-summary">
                  <h4>Summary</h4>
                  <div className="summary-grid">
                    {Object.entries(reportData.summary).map(([key, value]) => (
                      <div key={key} className="summary-item">
                        <span className="summary-label">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</span>
                        <span className="summary-value">
                          {typeof value === 'object' ? (
                            <div className="nested-summary">
                              {Object.entries(value).map(([subKey, subValue]) => (
                                <div key={subKey} className="nested-item">
                                  <span>{subKey.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</span>
                                  <span>{subValue}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            value
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {reportData.emergencyRequests && reportData.emergencyRequests.length > 0 && (
                  <div className="report-details">
                    <h4>Emergency Requests Details</h4>
                    <div className="requests-list">
                      {reportData.emergencyRequests.map((req) => (
                        <div key={req._id} className="request-item">
                          <div className="request-id">#{req._id.slice(-4)}</div>
                          <div className="request-info">
                            <span className="status-badge">{req.status}</span>
                            <span className="location">{req.location}</span>
                            <span className="vehicle">{req.vehicleMake} {req.vehicleModel}</span>
                            <span className="issue">{req.breakdownType}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {reportData.appointments && reportData.appointments.length > 0 && (
                  <div className="report-details">
                    <h4>Appointments Details</h4>
                    <div className="appointments-list">
                      {reportData.appointments.map((app) => (
                        <div key={app._id} className="appointment-item">
                          <div className="appointment-center">{app.center}</div>
                          <div className="appointment-info">
                            <span className="date">{app.date} at {app.time}</span>
                            <span className="service">{app.serviceType}</span>
                            <span className={`status-badge ${app.status?.toLowerCase() || 'pending'}`}>
                              {app.status || 'PENDING'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>
      
      {/* Message Modal */}
      {showMessageModal && (
        <div
          className="message-modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000
          }}
          onClick={(e) => {
            if (e.target.classList.contains('message-modal-overlay')) {
              setShowMessageModal(false);
            }
          }}
        >
          <div
            className="message-modal"
            style={{
              width: '100%',
              maxWidth: 500,
              background: '#fff',
              borderRadius: 8,
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              padding: '1.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>Send Message</h3>
              <button
                aria-label="Close"
                onClick={() => setShowMessageModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: 20, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            
            {selectedAppointment && (
              <div style={{ marginBottom: '1rem', padding: '0.75rem', background: '#f8f9fa', borderRadius: 4 }}>
                <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                  <strong>Service Center:</strong> {selectedAppointment.center}
                </p>
                <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                  <strong>Date:</strong> {selectedAppointment.date} at {selectedAppointment.time}
                </p>
                <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                  <strong>Service:</strong> {selectedAppointment.serviceType}
                </p>
              </div>
            )}
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                Message:
              </label>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type your message here..."
                style={{
                  width: '100%',
                  minHeight: 120,
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: 4,
                  resize: 'vertical',
                  fontSize: '0.9rem'
                }}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowMessageModal(false)}
                disabled={messageSubmitting}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#6c757d',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSendMessage}
                disabled={!messageText.trim() || messageSubmitting}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#007bff',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  opacity: (!messageText.trim() || messageSubmitting) ? 0.6 : 1
                }}
              >
                {messageSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Footer */}
      <footer className="modern-footer">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <h3>RoadGuard</h3>
              <p>Your trusted partner for emergency roadside assistance and automotive services.</p>
            </div>
            <div className="social-links">
              <a href="#" aria-label="Facebook">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" aria-label="Twitter">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" aria-label="Instagram">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" aria-label="LinkedIn">
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
          </div>
          
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/emergency-services">Emergency Services</Link></li>
              <li><Link to="/service-appointments">Service Appointments</Link></li>
              <li><Link to="/shop-now">Shop Now</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Services</h4>
            <ul>
              <li>Roadside Assistance</li>
              <li>Towing Services</li>
              <li>Battery Jump Start</li>
              <li>Fuel Delivery</li>
              <li>Lockout Service</li>
              <li>Tire Change</li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Contact Info</h4>
            <div className="contact-info">
              <p><i className="fas fa-phone"></i> +1 (555) 123-4567</p>
              <p><i className="fas fa-envelope"></i> support@roadguard.com</p>
              <p><i className="fas fa-map-marker-alt"></i> </p>
            </div>
            <div className="emergency-contact">
              <h5>24/7 Emergency Hotline</h5>
              <p className="emergency-number">1-800-4682-0000</p>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p>&copy; 2024 RoadGuard. All rights reserved.</p>
            <div className="footer-bottom-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default ServiceCenterHome; 