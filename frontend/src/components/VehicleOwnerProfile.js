import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/VehicleOwnerProfile.css';
import axios from 'axios';

function VehicleOwnerProfile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [userData, setUserData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    role: '',
    memberSince: new Date().toISOString().split('T')[0]
  });

  const [vehicles, setVehicles] = useState([
    {
      id: 1,
      make: 'Toyota',
      model: 'Corolla',
      year: 2020,
      color: 'Silver',
      licensePlate: 'ABC-1234',
      vin: '1HGBH41JXMN109186',
      insurance: 'Active',
      registration: 'Valid until 2025'
    },
    {
      id: 2,
      make: 'Honda',
      model: 'Civic',
      year: 2018,
      color: 'Blue',
      licensePlate: 'XYZ-5678',
      vin: '2T1BURHE0JC123456',
      insurance: 'Active',
      registration: 'Valid until 2024'
    }
  ]);

  const [serviceHistory, setServiceHistory] = useState([
    {
      id: 1,
      date: '2024-01-15',
      service: 'Battery Replacement',
      vehicle: 'Toyota Corolla',
      status: 'Completed',
      cost: 'Rs. 15,000',
      technician: 'Mr. Silva'
    },
    {
      id: 2,
      date: '2023-12-20',
      service: 'Tire Change',
      vehicle: 'Honda Civic',
      status: 'Completed',
      cost: 'Rs. 25,000',
      technician: 'Mr. Perera'
    },
    {
      id: 3,
      date: '2023-11-10',
      service: 'Emergency Towing',
      vehicle: 'Toyota Corolla',
      status: 'Completed',
      cost: 'Rs. 8,000',
      technician: 'Mr. Fernando'
    }
  ]);

  const [emergencyRequests, setEmergencyRequests] = useState([
    {
      id: 1,
      date: '2024-01-20',
      type: 'Battery Service',
      location: 'Colombo 03',
      status: 'Resolved',
      responseTime: '15 minutes'
    },
    {
      id: 2,
      date: '2023-12-15',
      type: 'Towing Service',
      location: 'Kandy',
      status: 'Resolved',
      responseTime: '25 minutes'
    }
  ]);

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    make: '',
    model: '',
    year: '',
    color: '',
    licensePlate: '',
    vin: '',
    insurance: 'Active',
    registration: ''
  });

  useEffect(() => {
    // Fetch user data from backend
    fetchUserData();
    
    // Check if this is the vehicleowner@gmail.com user and set up their profile
    const currentEmail = localStorage.getItem('userEmail');
    if (currentEmail === 'vehicleowner@gmail.com') {
      // Set up default profile for vehicleowner@gmail.com
      const defaultProfile = {
        fullName: 'Vehicle Owner',
        email: 'vehicleowner@gmail.com',
        phoneNumber: '+94 71 234 5678',
        role: 'Vehicle Owner',
        memberSince: new Date().toISOString().split('T')[0]
      };
      
      // Save to localStorage if not already saved
      if (!localStorage.getItem('userData')) {
        localStorage.setItem('userData', JSON.stringify(defaultProfile));
      }
      
      setUserData(defaultProfile);
    }
  }, []);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      
      // Load user data from localStorage (signup data)
      const savedUserData = localStorage.getItem('userData');
      if (savedUserData) {
        const parsedUserData = JSON.parse(savedUserData);
        setUserData(parsedUserData);
      } else {
        // If no saved data, check for vehicleowner@gmail.com specifically
        const currentEmail = localStorage.getItem('userEmail');
        if (currentEmail === 'vehicleowner@gmail.com') {
          // Set default data for vehicleowner@gmail.com
          setUserData({
            fullName: 'Vehicle Owner',
            email: 'vehicleowner@gmail.com',
            phoneNumber: '+94 71 234 5678',
            role: 'Vehicle Owner',
            memberSince: new Date().toISOString().split('T')[0]
          });
        }
      }

      // Load saved profile data from localStorage
      const savedProfile = localStorage.getItem('userProfile');
      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile);
        setUserData(prev => ({ ...prev, ...parsedProfile }));
      }

      // Load saved vehicles from localStorage
      const savedVehicles = localStorage.getItem('userVehicles');
      if (savedVehicles) {
        const parsedVehicles = JSON.parse(savedVehicles);
        setVehicles(parsedVehicles);
      }
      
      // This would be replaced with actual API call
      // const response = await axios.get('http://localhost:5000/api/user/profile', {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // setUserData(response.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleEdit = () => {
    setEditData({ ...userData });
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      // Validate required fields
      if (!editData.fullName || !editData.email || !editData.phoneNumber) {
        alert('Please fill in all required fields (Full Name, Email, Phone Number)');
        return;
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editData.email)) {
        alert('Please enter a valid email address');
        return;
      }

      // Validate phone format (basic validation)
      if (editData.phone.length < 10) {
        alert('Please enter a valid phone number');
        return;
      }

      // Save to localStorage for persistence
      localStorage.setItem('userProfile', JSON.stringify(editData));
      
      // Update state
      setUserData(editData);
      setIsEditing(false);
      
      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'success-message';
      successMessage.innerHTML = `
        <i class="fas fa-check-circle"></i>
        Profile updated successfully!
      `;
      document.body.appendChild(successMessage);
      
      // Remove success message after 3 seconds
      setTimeout(() => {
        if (successMessage.parentNode) {
          successMessage.parentNode.removeChild(successMessage);
        }
      }, 3000);

    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({});
  };

  const handleEditVehicle = (vehicle) => {
    setEditingVehicle(vehicle);
  };

  const handleSaveVehicle = () => {
    // Validate required fields
    const vehicleToValidate = editingVehicle || newVehicle;
    if (!vehicleToValidate.make || !vehicleToValidate.model || !vehicleToValidate.licensePlate) {
      alert('Please fill in all required fields (Make, Model, License Plate)');
      return;
    }

    if (editingVehicle) {
      // Update existing vehicle
      const updatedVehicles = vehicles.map(v => 
        v.id === editingVehicle.id ? editingVehicle : v
      );
      setVehicles(updatedVehicles);
      localStorage.setItem('userVehicles', JSON.stringify(updatedVehicles));
      setEditingVehicle(null);
      
      // Show success message
      showSuccessMessage('Vehicle updated successfully!');
    } else if (showAddVehicle) {
      // Add new vehicle
      const vehicleToAdd = {
        ...newVehicle,
        id: Date.now() // Simple ID generation
      };
      const updatedVehicles = [...vehicles, vehicleToAdd];
      setVehicles(updatedVehicles);
      localStorage.setItem('userVehicles', JSON.stringify(updatedVehicles));
      setShowAddVehicle(false);
      setNewVehicle({
        make: '',
        model: '',
        year: '',
        color: '',
        licensePlate: '',
        vin: '',
        insurance: 'Active',
        registration: ''
      });
      
      // Show success message
      showSuccessMessage('Vehicle added successfully!');
    }
  };

  const handleCancelVehicle = () => {
    setEditingVehicle(null);
    setShowAddVehicle(false);
    setNewVehicle({
      make: '',
      model: '',
      year: '',
      color: '',
      licensePlate: '',
      vin: '',
      insurance: 'Active',
      registration: ''
    });
  };

  const showSuccessMessage = (message) => {
    const successMessage = document.createElement('div');
    successMessage.className = 'success-message';
    successMessage.innerHTML = `
      <i class="fas fa-check-circle"></i>
      ${message}
    `;
    document.body.appendChild(successMessage);
    
    // Remove success message after 3 seconds
    setTimeout(() => {
      if (successMessage.parentNode) {
        successMessage.parentNode.removeChild(successMessage);
      }
    }, 3000);
  };

  const handleDeleteVehicle = (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      const updatedVehicles = vehicles.filter(v => v.id !== vehicleId);
      setVehicles(updatedVehicles);
      localStorage.setItem('userVehicles', JSON.stringify(updatedVehicles));
      showSuccessMessage('Vehicle deleted successfully!');
    }
  };

  const handleAddVehicle = () => {
    setShowAddVehicle(true);
    setEditingVehicle(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="profile-container">
      <header className="profile-header">
        <div className="header-content">
          <Link to="/home" className="back-btn">
            <i className="fas fa-arrow-left"></i>
            Back to Home
          </Link>
          <h1>Vehicle Owner Profile</h1>
          <button onClick={handleLogout} className="logout-btn">
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </header>

      <div className="profile-content">
        <div className="profile-header-section">
          <div className="user-info-card">
            <div className="user-avatar">
              <div className="avatar-circle">
                <i className="fas fa-user"></i>
              </div>
              <div className="online-status"></div>
            </div>
            <div className="user-details">
              <h2>{userData.fullName || 'Vehicle Owner'}</h2>
              <p className="membership-badge">{userData.role || 'Vehicle Owner'} Member</p>
              <p className="member-since">Member since {new Date(userData.memberSince).toLocaleDateString()}</p>
              <div className="user-stats">
                <div className="stat">
                  <span className="stat-number">{vehicles.length}</span>
                  <span className="stat-label">Vehicles</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{serviceHistory.length}</span>
                  <span className="stat-label">Services</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{emergencyRequests.length}</span>
                  <span className="stat-label">Emergencies</span>
                </div>
              </div>
            </div>
          </div>

          <nav className="profile-nav-horizontal">
            <button 
              className={`nav-tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <i className="fas fa-user"></i>
              Personal Info
            </button>
            <button 
              className={`nav-tab ${activeTab === 'vehicles' ? 'active' : ''}`}
              onClick={() => setActiveTab('vehicles')}
            >
              <i className="fas fa-car"></i>
              My Vehicles
            </button>
            <button 
              className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <i className="fas fa-history"></i>
              Service History
            </button>
            <button 
              className={`nav-tab ${activeTab === 'emergency' ? 'active' : ''}`}
              onClick={() => setActiveTab('emergency')}
            >
              <i className="fas fa-phone"></i>
              Emergency Requests
            </button>
            <button 
              className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <i className="fas fa-cog"></i>
              Settings
            </button>
          </nav>
        </div>

        <div className="profile-main">
          {activeTab === 'profile' && (
            <div className="tab-content">
              <div className="content-header">
                <h2>Personal Information</h2>
                {!isEditing && (
                  <button onClick={handleEdit} className="edit-btn">
                    <i className="fas fa-edit"></i>
                    Edit Profile
                  </button>
                )}
              </div>

              <div className="profile-form">
                <div className="form-group">
                  <label>Full Name</label>
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={editData.fullName || ''} 
                      onChange={(e) => setEditData({...editData, fullName: e.target.value})}
                    />
                  ) : (
                    <p>{userData.fullName || 'Vehicle Owner'}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  {isEditing ? (
                    <input 
                      type="email" 
                      value={editData.email || ''} 
                      onChange={(e) => setEditData({...editData, email: e.target.value})}
                    />
                  ) : (
                    <p>{userData.email || 'vehicleowner@gmail.com'}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  {isEditing ? (
                    <input 
                      type="tel" 
                      value={editData.phoneNumber || ''} 
                      onChange={(e) => setEditData({...editData, phoneNumber: e.target.value})}
                    />
                  ) : (
                    <p>{userData.phoneNumber || '+94 71 234 5678'}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Role</label>
                  {isEditing ? (
                    <select 
                      value={editData.role || ''} 
                      onChange={(e) => setEditData({...editData, role: e.target.value})}
                    >
                      <option value="Vehicle Owner">Vehicle Owner</option>
                      <option value="Spare Parts Shop Owner">Spare Parts Shop Owner</option>
                      <option value="Service Center Owner">Service Center Owner</option>
                    </select>
                  ) : (
                    <p>{userData.role || 'Vehicle Owner'}</p>
                  )}
                </div>

                {isEditing && (
                  <div className="form-actions">
                    <button onClick={handleSave} className="save-btn">
                      <i className="fas fa-save"></i>
                      Save Changes
                    </button>
                    <button onClick={handleCancel} className="cancel-btn">
                      <i className="fas fa-times"></i>
                      Cancel
                    </button>
                  </div>
                )}
              </div>


            </div>
          )}

          {activeTab === 'vehicles' && (
            <div className="tab-content">
              <div className="content-header">
                <h2>My Vehicles</h2>
                <button onClick={handleAddVehicle} className="add-btn">
                  <i className="fas fa-plus"></i>
                  Add Vehicle
                </button>
              </div>

              {/* Add Vehicle Form */}
              {showAddVehicle && (
                <div className="vehicle-form">
                  <h3>Add New Vehicle</h3>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Make</label>
                      <input 
                        type="text" 
                        value={newVehicle.make} 
                        onChange={(e) => setNewVehicle({...newVehicle, make: e.target.value})}
                        placeholder="e.g., Toyota"
                      />
                    </div>
                    <div className="form-group">
                      <label>Model</label>
                      <input 
                        type="text" 
                        value={newVehicle.model} 
                        onChange={(e) => setNewVehicle({...newVehicle, model: e.target.value})}
                        placeholder="e.g., Corolla"
                      />
                    </div>
                    <div className="form-group">
                      <label>Year</label>
                      <input 
                        type="number" 
                        value={newVehicle.year} 
                        onChange={(e) => setNewVehicle({...newVehicle, year: e.target.value})}
                        placeholder="e.g., 2020"
                      />
                    </div>
                    <div className="form-group">
                      <label>Color</label>
                      <input 
                        type="text" 
                        value={newVehicle.color} 
                        onChange={(e) => setNewVehicle({...newVehicle, color: e.target.value})}
                        placeholder="e.g., Silver"
                      />
                    </div>
                    <div className="form-group">
                      <label>License Plate</label>
                      <input 
                        type="text" 
                        value={newVehicle.licensePlate} 
                        onChange={(e) => setNewVehicle({...newVehicle, licensePlate: e.target.value})}
                        placeholder="e.g., ABC-1234"
                      />
                    </div>
                    <div className="form-group">
                      <label>VIN</label>
                      <input 
                        type="text" 
                        value={newVehicle.vin} 
                        onChange={(e) => setNewVehicle({...newVehicle, vin: e.target.value})}
                        placeholder="Vehicle Identification Number"
                      />
                    </div>
                    <div className="form-group">
                      <label>Insurance Status</label>
                      <select 
                        value={newVehicle.insurance} 
                        onChange={(e) => setNewVehicle({...newVehicle, insurance: e.target.value})}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Expired">Expired</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Registration</label>
                      <input 
                        type="text" 
                        value={newVehicle.registration} 
                        onChange={(e) => setNewVehicle({...newVehicle, registration: e.target.value})}
                        placeholder="e.g., Valid until 2025"
                      />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button onClick={handleSaveVehicle} className="save-btn">
                      <i className="fas fa-save"></i>
                      Add Vehicle
                    </button>
                    <button onClick={handleCancelVehicle} className="cancel-btn">
                      <i className="fas fa-times"></i>
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="vehicles-grid">
                {vehicles.map(vehicle => (
                  <div key={vehicle.id} className="vehicle-card">
                    <div className="vehicle-header">
                      <h3>{vehicle.make} {vehicle.model}</h3>
                      <span className={`status ${vehicle.insurance === 'Active' ? 'active' : 'inactive'}`}>
                        {vehicle.insurance}
                      </span>
                    </div>
                    
                    {editingVehicle && editingVehicle.id === vehicle.id ? (
                      <div className="vehicle-edit-form">
                        <div className="form-grid">
                          <div className="form-group">
                            <label>Make</label>
                            <input 
                              type="text" 
                              value={editingVehicle.make} 
                              onChange={(e) => setEditingVehicle({...editingVehicle, make: e.target.value})}
                            />
                          </div>
                          <div className="form-group">
                            <label>Model</label>
                            <input 
                              type="text" 
                              value={editingVehicle.model} 
                              onChange={(e) => setEditingVehicle({...editingVehicle, model: e.target.value})}
                            />
                          </div>
                          <div className="form-group">
                            <label>Year</label>
                            <input 
                              type="number" 
                              value={editingVehicle.year} 
                              onChange={(e) => setEditingVehicle({...editingVehicle, year: e.target.value})}
                            />
                          </div>
                          <div className="form-group">
                            <label>Color</label>
                            <input 
                              type="text" 
                              value={editingVehicle.color} 
                              onChange={(e) => setEditingVehicle({...editingVehicle, color: e.target.value})}
                            />
                          </div>
                          <div className="form-group">
                            <label>License Plate</label>
                            <input 
                              type="text" 
                              value={editingVehicle.licensePlate} 
                              onChange={(e) => setEditingVehicle({...editingVehicle, licensePlate: e.target.value})}
                            />
                          </div>
                          <div className="form-group">
                            <label>VIN</label>
                            <input 
                              type="text" 
                              value={editingVehicle.vin} 
                              onChange={(e) => setEditingVehicle({...editingVehicle, vin: e.target.value})}
                            />
                          </div>
                          <div className="form-group">
                            <label>Insurance Status</label>
                            <select 
                              value={editingVehicle.insurance} 
                              onChange={(e) => setEditingVehicle({...editingVehicle, insurance: e.target.value})}
                            >
                              <option value="Active">Active</option>
                              <option value="Inactive">Inactive</option>
                              <option value="Expired">Expired</option>
                            </select>
                          </div>
                          <div className="form-group">
                            <label>Registration</label>
                            <input 
                              type="text" 
                              value={editingVehicle.registration} 
                              onChange={(e) => setEditingVehicle({...editingVehicle, registration: e.target.value})}
                            />
                          </div>
                        </div>
                        <div className="form-actions">
                          <button onClick={handleSaveVehicle} className="save-btn">
                            <i className="fas fa-save"></i>
                            Save Changes
                          </button>
                          <button onClick={handleCancelVehicle} className="cancel-btn">
                            <i className="fas fa-times"></i>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="vehicle-details">
                          <div className="detail-item">
                            <span className="label">Year:</span>
                            <span>{vehicle.year}</span>
                          </div>
                          <div className="detail-item">
                            <span className="label">Color:</span>
                            <span>{vehicle.color}</span>
                          </div>
                          <div className="detail-item">
                            <span className="label">License Plate:</span>
                            <span>{vehicle.licensePlate}</span>
                          </div>
                          <div className="detail-item">
                            <span className="label">VIN:</span>
                            <span>{vehicle.vin}</span>
                          </div>
                          <div className="detail-item">
                            <span className="label">Registration:</span>
                            <span>{vehicle.registration}</span>
                          </div>
                        </div>
                        <div className="vehicle-actions">
                          <button onClick={() => handleEditVehicle(vehicle)} className="action-btn">
                            <i className="fas fa-edit"></i>
                            Edit
                          </button>
                          <button onClick={() => handleDeleteVehicle(vehicle.id)} className="action-btn delete">
                            <i className="fas fa-trash"></i>
                            Delete
                          </button>
                          <button className="action-btn">
                            <i className="fas fa-tools"></i>
                            Service History
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="tab-content">
              <div className="content-header">
                <h2>Service History</h2>
              </div>

              <div className="history-table">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Service</th>
                      <th>Vehicle</th>
                      <th>Status</th>
                      <th>Cost</th>
                      <th>Technician</th>
                    </tr>
                  </thead>
                  <tbody>
                    {serviceHistory.map(service => (
                      <tr key={service.id}>
                        <td>{new Date(service.date).toLocaleDateString()}</td>
                        <td>{service.service}</td>
                        <td>{service.vehicle}</td>
                        <td>
                          <span className={`status ${service.status.toLowerCase()}`}>
                            {service.status}
                          </span>
                        </td>
                        <td>{service.cost}</td>
                        <td>{service.technician}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'emergency' && (
            <div className="tab-content">
              <div className="content-header">
                <h2>Emergency Requests</h2>
              </div>

              <div className="emergency-requests">
                {emergencyRequests.map(request => (
                  <div key={request.id} className="request-card">
                    <div className="request-header">
                      <h3>{request.type}</h3>
                      <span className={`status ${request.status.toLowerCase()}`}>
                        {request.status}
                      </span>
                    </div>
                    <div className="request-details">
                      <div className="detail-item">
                        <span className="label">Date:</span>
                        <span>{new Date(request.date).toLocaleDateString()}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Location:</span>
                        <span>{request.location}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Response Time:</span>
                        <span>{request.responseTime}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="tab-content">
              <div className="content-header">
                <h2>Account Settings</h2>
              </div>

              <div className="settings-section">
                <h3>Notification Preferences</h3>
                <div className="setting-item">
                  <div className="setting-info">
                    <h4>Email Notifications</h4>
                    <p>Receive updates about your services via email</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="setting-item">
                  <div className="setting-info">
                    <h4>SMS Notifications</h4>
                    <p>Receive emergency alerts via SMS</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="setting-item">
                  <div className="setting-info">
                    <h4>Push Notifications</h4>
                    <p>Receive app notifications for service updates</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>

              <div className="settings-section">
                <h3>Security</h3>
                <button className="security-btn">
                  <i className="fas fa-key"></i>
                  Change Password
                </button>
                <button className="security-btn">
                  <i className="fas fa-shield-alt"></i>
                  Two-Factor Authentication
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VehicleOwnerProfile; 