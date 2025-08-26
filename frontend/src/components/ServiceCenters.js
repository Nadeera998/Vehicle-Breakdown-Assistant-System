import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/ServiceCenters.css';

function ServiceCenters() {
  const [filters, setFilters] = useState({
    location: '',
    serviceType: '',
    rating: '',
    availability: ''
  });

  const [sortBy, setSortBy] = useState('name');
  const [serviceCenters, setServiceCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // State for rating and feedback
  const [ratings, setRatings] = useState({});
  const [feedback, setFeedback] = useState({});
  const [showFeedbackForm, setShowFeedbackForm] = useState({});

  // Booking modal state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingCenter, setBookingCenter] = useState(null);
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    center: '',
    serviceType: 'General Maintenance',
    date: '',
    time: '',
    vehicleInfo: '',
    notes: ''
  });

  // Determine the source page based on referrer or URL parameters
  const getSourcePage = () => {
    const urlParams = new URLSearchParams(location.search);
    const source = urlParams.get('source');
    if (source) return source;
    
    // Fallback to checking referrer
    const referrer = document.referrer;
    if (referrer.includes('/service-appointments')) {
      return 'service-appointments';
    } else if (referrer.includes('/home') || referrer.includes('localhost:3000/')) {
      return 'home';
    }
    return 'home'; // Default to home
  };

  const sourcePage = getSourcePage();
  
  // Debug logging
  console.log('ServiceCenters component - Source page:', sourcePage);
  console.log('ServiceCenters component - URL params:', new URLSearchParams(location.search).toString());
  console.log('ServiceCenters component - Referrer:', document.referrer);

  useEffect(() => {
    // First try to load cached data for immediate display (only if no fresh data is available)
    const cached = localStorage.getItem('cachedServiceCenters');
    if (cached) {
      try {
        const cachedCenters = JSON.parse(cached);
        setServiceCenters(cachedCenters);
        console.log('Loaded cached service centers on mount:', cachedCenters.length);
      } catch (e) {
        console.error('Error parsing cached data on mount:', e);
        setServiceCenters([]);
      }
    }
    
    // Then fetch fresh data from API to ensure we have the latest state
    fetchServiceCenters();
    
    // Also fetch when the page becomes visible (user navigates back)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchServiceCenters();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const fetchServiceCenters = async () => {
    try {
      setError(null);
      console.log('Fetching service centers...');
      const response = await fetch('http://localhost:5000/api/service-centers');
      console.log('Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Service centers data:', data);
        const centers = data.data || [];
        setServiceCenters(centers);
        
        // Only cache the data if we got a successful response from the API
        // This ensures deleted items don't reappear from cache
        localStorage.setItem('cachedServiceCenters', JSON.stringify(centers));
        console.log('Updated cached service centers with fresh data:', centers.length);
      } else {
        console.error('Failed to fetch service centers:', response.status, response.statusText);
        const errorData = await response.json().catch(() => ({}));
        console.error('Error details:', errorData);
        setError('Failed to fetch service centers. Please try again.');
        
        // Only load cached data if API fails, but be more careful about it
        const cached = localStorage.getItem('cachedServiceCenters');
        if (cached) {
          try {
            const cachedCenters = JSON.parse(cached);
            setServiceCenters(cachedCenters);
            console.log('Loaded cached service centers as fallback:', cachedCenters.length);
          } catch (e) {
            console.error('Error parsing cached data:', e);
            setServiceCenters([]);
          }
        } else {
          setServiceCenters([]);
        }
      }
    } catch (error) {
      console.error('Error fetching service centers:', error);
      setError('Network error. Please check your connection.');
      
      // Only load cached data if network error occurs
      const cached = localStorage.getItem('cachedServiceCenters');
      if (cached) {
        try {
          const cachedCenters = JSON.parse(cached);
          setServiceCenters(cachedCenters);
          console.log('Loaded cached service centers due to network error:', cachedCenters.length);
        } catch (e) {
          console.error('Error parsing cached data:', e);
          setServiceCenters([]);
        }
      } else {
        setServiceCenters([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBookService = (center) => {
    setBookingCenter(center);
    setBookingForm(prev => ({
      ...prev,
      center: center.name || ''
    }));
    setShowBookingModal(true);
  };

  const handleBookingInputChange = (e) => {
    const { name, value } = e.target;
    setBookingForm(prev => ({ ...prev, [name]: value }));
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    if (!bookingForm.center || !bookingForm.date || !bookingForm.time || !bookingForm.serviceType) {
      alert('Please fill all required fields');
      return;
    }
    try {
      setBookingSubmitting(true);
      const response = await fetch('http://localhost:5000/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          center: bookingForm.center,
          date: bookingForm.date,
          time: bookingForm.time,
          serviceType: bookingForm.serviceType,
          vehicleInfo: bookingForm.vehicleInfo,
          notes: bookingForm.notes
        })
      });
      if (response.ok) {
        alert('Service booked successfully!');
        setShowBookingModal(false);
        setBookingCenter(null);
        setBookingForm({ center: '', serviceType: 'General Maintenance', date: '', time: '', vehicleInfo: '', notes: '' });
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('Failed to book service:', errorData);
        alert('Failed to book service. Please try again.');
      }
    } catch (error) {
      console.error('Error booking service:', error);
      alert('Network error while booking service.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const handleSortChange = (value) => {
    setSortBy(value);
  };

  // Filter and sort service centers based on current filters
  const getFilteredAndSortedServiceCenters = () => {
    let filtered = [...serviceCenters];

    // Apply location filter (town name)
    if (filters.location) {
      filtered = filtered.filter(center => 
        center.town && center.town.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Apply service type filter
    if (filters.serviceType) {
      filtered = filtered.filter(center => 
        center.services && center.services.some(service => 
          service.toLowerCase().includes(filters.serviceType.toLowerCase())
        )
      );
    }

    // Apply rating filter
    if (filters.rating) {
      const minRating = parseInt(filters.rating);
      filtered = filtered.filter(center => 
        center.rating && center.rating >= minRating
      );
    }

    // Apply availability filter
    if (filters.availability) {
      if (filters.availability === 'emergency') {
        filtered = filtered.filter(center => 
          center.services && center.services.some(service => 
            service.toLowerCase().includes('emergency')
          )
        );
      }
      // Add more availability filters as needed
    }

    // Sort the filtered results
    switch (sortBy) {
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'reviews':
        filtered.sort((a, b) => (b.reviews?.length || 0) - (a.reviews?.length || 0));
        break;
      default:
        break;
    }

    return filtered;
  };

  const handleEdit = (center) => {
    // Store the service center data in localStorage for editing
    localStorage.setItem('editingServiceCenter', JSON.stringify(center));
    // Navigate to the service appointment page for editing
    navigate('/service-appointments');
  };

  const handleDelete = async (centerId) => {
    if (window.confirm('Are you sure you want to delete this service center?')) {
      try {
        const response = await fetch(`http://localhost:5000/api/service-centers/${centerId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });

        if (response.ok) {
          // Remove from local state
          setServiceCenters(prev => prev.filter(center => center._id !== centerId));
          
          // Update cached data immediately
          const cachedCenters = JSON.parse(localStorage.getItem('cachedServiceCenters') || '[]');
          const updatedCachedCenters = cachedCenters.filter(center => center._id !== centerId);
          localStorage.setItem('cachedServiceCenters', JSON.stringify(updatedCachedCenters));
          
          // Also remove from createdServiceCenter if it exists
          const createdCenter = localStorage.getItem('createdServiceCenter');
          if (createdCenter) {
            try {
              const createdCenterData = JSON.parse(createdCenter);
              if (createdCenterData._id === centerId) {
                localStorage.removeItem('createdServiceCenter');
              }
            } catch (e) {
              console.error('Error parsing createdServiceCenter:', e);
            }
          }
          
          alert('Service center deleted successfully!');
        } else {
          console.error('Failed to delete service center');
          const errorData = await response.json().catch(() => ({}));
          console.error('Error details:', errorData);
          alert('Failed to delete service center. Please try again.');
        }
      } catch (error) {
        console.error('Error deleting service center:', error);
        alert('Error deleting service center. Please try again.');
      }
    }
  };

  // Rating and feedback handlers
  const handleRating = (centerId, rating) => {
    setRatings(prev => ({
      ...prev,
      [centerId]: rating
    }));
  };

  const handleFeedbackChange = (centerId, value) => {
    setFeedback(prev => ({
      ...prev,
      [centerId]: value
    }));
  };

  const toggleFeedbackForm = (centerId) => {
    setShowFeedbackForm(prev => ({
      ...prev,
      [centerId]: !prev[centerId]
    }));
  };

  const submitFeedback = async (centerId) => {
    const rating = ratings[centerId];
    const feedbackText = feedback[centerId];
    
    if (!rating) {
      alert('Please select a rating before submitting feedback.');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/service-centers/${centerId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          rating: rating,
          comment: feedbackText || ''
        }),
      });

      if (response.ok) {
        alert('Thank you for your feedback!');
        // Reset the form
        setRatings(prev => {
          const newRatings = { ...prev };
          delete newRatings[centerId];
          return newRatings;
        });
        setFeedback(prev => {
          const newFeedback = { ...prev };
          delete newFeedback[centerId];
          return newFeedback;
        });
        setShowFeedbackForm(prev => ({
          ...prev,
          [centerId]: false
        }));
        
        // Refresh the service centers to show updated ratings
        fetchServiceCenters();
      } else {
        alert('Failed to submit feedback. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Error submitting feedback. Please try again.');
    }
  };

  const renderServiceCenterCard = (center) => (
    <div key={center._id} className="service-center-card">
      <div className="card-image">
        {center.picture ? (
          <img src={center.picture} alt={center.name} />
        ) : (
          <div className="placeholder-image">
            <i className="fas fa-tools"></i>
          </div>
        )}
      </div>
      <div className="card-content">
        <h3>{center.name}</h3>
        <p className="location">
          <i className="fas fa-map-marker-alt"></i> {center.town}, {center.address}
        </p>
        <p className="phone">
          <i className="fas fa-phone"></i> {center.phone}
        </p>
        {center.description && (
          <p className="description">{center.description}</p>
        )}
        {center.services && center.services.length > 0 && (
          <div className="services">
            <strong>Services:</strong>
            <div className="service-tags">
              {center.services.map((service, index) => (
                <span key={index} className="service-tag">{service}</span>
              ))}
            </div>
          </div>
        )}
        {center.hours && (
          <p className="hours">
            <i className="fas fa-clock"></i> {center.hours}
          </p>
        )}
        
        {/* Rating and Feedback Section - Only for home page */}
        {sourcePage === 'home' && (
          <div className="rating-feedback-section" style={{ marginTop: '1rem', padding: '1rem', borderTop: '1px solid #e5e7eb' }}>
            {/* Current Rating Display */}
            <div className="current-rating" style={{ marginBottom: '1rem' }}>
              <strong>Current Rating:</strong>
              <div className="stars" style={{ display: 'inline-block', marginLeft: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <i
                    key={star}
                    className={`fas fa-star ${star <= (center.rating || 0) ? 'text-yellow-400' : 'text-gray-300'}`}
                    style={{ color: star <= (center.rating || 0) ? '#fbbf24' : '#d1d5db' }}
                  ></i>
                ))}
                <span style={{ marginLeft: '0.5rem', fontSize: '0.9rem', color: '#6b7280' }}>
                  ({center.rating ? center.rating.toFixed(1) : '0'} / 5)
                </span>
              </div>
            </div>

            {/* Rating Input */}
            <div className="rating-input" style={{ marginBottom: '1rem' }}>
              <strong>Rate this service center:</strong>
              <div className="stars" style={{ display: 'inline-block', marginLeft: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <i
                    key={star}
                    className={`fas fa-star ${star <= (ratings[center._id] || 0) ? 'text-yellow-400' : 'text-gray-300'}`}
                    style={{ 
                      color: star <= (ratings[center._id] || 0) ? '#fbbf24' : '#d1d5db',
                      cursor: 'pointer',
                      fontSize: '1.2rem',
                      marginRight: '0.2rem'
                    }}
                    onClick={() => handleRating(center._id, star)}
                  ></i>
                ))}
              </div>
            </div>

            {/* Feedback Form */}
            <div className="feedback-section">
              <button
                onClick={() => toggleFeedbackForm(center._id)}
                style={{
                  background: '#3b82f6',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.5rem 1rem',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  marginBottom: '0.5rem'
                }}
              >
                {showFeedbackForm[center._id] ? 'Hide Feedback' : 'Add Feedback'}
              </button>
              
              {showFeedbackForm[center._id] && (
                <div className="feedback-form" style={{ marginTop: '0.5rem' }}>
                  <textarea
                    placeholder="Share your experience with this service center..."
                    value={feedback[center._id] || ''}
                    onChange={(e) => handleFeedbackChange(center._id, e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: '80px',
                      padding: '0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      resize: 'vertical',
                      marginBottom: '0.5rem'
                    }}
                  />
                  <button
                    onClick={() => submitFeedback(center._id)}
                    style={{
                      background: '#10b981',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '0.5rem 1rem',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      marginRight: '0.5rem'
                    }}
                  >
                    Submit Feedback
                  </button>
                  <button
                    onClick={() => toggleFeedbackForm(center._id)}
                    style={{
                      background: '#6b7280',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '0.5rem 1rem',
                      cursor: 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Display existing reviews */}
            {center.reviews && center.reviews.length > 0 && (
              <div className="existing-reviews" style={{ marginTop: '1rem' }}>
                <strong>Recent Reviews:</strong>
                <div style={{ maxHeight: '150px', overflowY: 'auto', marginTop: '0.5rem' }}>
                  {center.reviews.slice(0, 3).map((review, index) => (
                    <div key={index} style={{ 
                      padding: '0.5rem', 
                      border: '1px solid #e5e7eb', 
                      borderRadius: '4px', 
                      marginBottom: '0.5rem',
                      backgroundColor: '#f9fafb'
                    }}>
                      <div className="review-rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i
                            key={star}
                            className={`fas fa-star ${star <= review.rating ? 'text-yellow-400' : 'text-gray-300'}`}
                            style={{ color: star <= review.rating ? '#fbbf24' : '#d1d5db', fontSize: '0.8rem' }}
                          ></i>
                        ))}
                      </div>
                      {review.comment && (
                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem' }}>"{review.comment}"</p>
                      )}
                      <small style={{ color: '#6b7280', fontSize: '0.8rem' }}>
                        {review.user?.fullName || 'Anonymous'} - {new Date(review.date).toLocaleDateString()}
                      </small>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        
        <div className="card-actions">
          {sourcePage === 'home' ? (
            // Buttons for home page navigation
            <>
              <button className="contact-btn">Contact</button>
              <button className="book-btn" onClick={() => handleBookService(center)}>Book Service</button>
            </>
          ) : (
            // Buttons for service-appointments page navigation
            <>
              <button 
                className="edit-btn" 
                onClick={() => handleEdit(center)}
                style={{
                  background: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.5rem 1rem',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  marginLeft: '0.5rem'
                }}
              >
                <i className="fas fa-edit"></i> Edit
              </button>
              <button 
                className="delete-btn" 
                onClick={() => handleDelete(center._id)}
                style={{
                  background: '#dc2626',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.5rem 1rem',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  marginLeft: '0.5rem'
                }}
              >
                <i className="fas fa-trash"></i> Delete
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="service-centers-page">
      {/* Header */}
      <header className="service-centers-header">
        <nav>
          <div className="logo">
            <h1>RoadGuard</h1>
          </div>
          <ul className="nav-menu">
            <li className="active">Service Centers</li>
            <li style={{ fontSize: '0.8rem', color: '#666', fontStyle: 'italic' }}>
              Mode: {sourcePage === 'home' ? 'Public View' : 'Admin View'}
            </li>
          </ul>
          <div className="nav-buttons">
            <button className="back-btn">
              <i className="fas fa-arrow-left"></i>
              Back
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Banner Section */}
      <section className="hero-banner">
        <div className="banner-overlay">
          <div className="banner-content">
            <h1>Find Your Nearest Service Center</h1>
            <p>Professional automotive services at your fingertips</p>
          </div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="filter-section">
        <div className="filter-container">
          <div className="filter-group">
            <label htmlFor="location">Town</label>
            <input 
              type="text"
              id="location" 
              placeholder="Enter town name..."
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="serviceType">Service Type</label>
            <select 
              id="serviceType" 
              value={filters.serviceType}
              onChange={(e) => handleFilterChange('serviceType', e.target.value)}
            >
              <option value="">All Services</option>
              <option value="general">General Maintenance</option>
              <option value="engine">Engine Repair</option>
              <option value="brake">Brake Service</option>
              <option value="tire">Tire Service</option>
              <option value="electrical">Electrical</option>
              <option value="diagnostic">Diagnostic</option>
              <option value="emergency">Emergency Service</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="rating">Rating</label>
            <select 
              id="rating" 
              value={filters.rating}
              onChange={(e) => handleFilterChange('rating', e.target.value)}
            >
              <option value="">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4+ Stars</option>
              <option value="3">3+ Stars</option>
              <option value="2">2+ Stars</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="distance">Distance</label>
            <select 
              id="distance" 
              value={filters.distance}
              onChange={(e) => handleFilterChange('distance', e.target.value)}
            >
              <option value="">Any Distance</option>
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="20">Within 20 km</option>
              <option value="50">Within 50 km</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="availability">Availability</label>
            <select 
              id="availability" 
              value={filters.availability}
              onChange={(e) => handleFilterChange('availability', e.target.value)}
            >
              <option value="">Any Time</option>
              <option value="open">Open Now</option>
              <option value="24h">24/7 Service</option>
              <option value="weekend">Weekend Service</option>
              <option value="emergency">Emergency Service</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="sortBy">Sort By</label>
            <select 
              id="sortBy" 
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
            >
              <option value="name">Name (A-Z)</option>
              <option value="rating">Rating (High to Low)</option>
              <option value="distance">Distance (Nearest First)</option>
              <option value="reviews">Most Reviews</option>
              <option value="price">Price (Low to High)</option>
            </select>
          </div>
        </div>

        <div className="filter-actions">
          <button className="clear-filters-btn" onClick={() => setFilters({
            location: '',
            serviceType: '',
            rating: '',
            availability: ''
          })}>
            <i className="fas fa-times"></i>
            Clear Filters
          </button>
          <button className="refresh-btn" onClick={fetchServiceCenters}>
            <i className="fas fa-sync-alt"></i>
            Refresh
          </button>
          <button className="apply-filters-btn">
            <i className="fas fa-filter"></i>
            Apply Filters
          </button>
        </div>
      </section>

      {/* Main Content */}
      <main className="service-centers-container">
        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button onClick={fetchServiceCenters} className="retry-btn">
              <i className="fas fa-redo"></i> Retry
            </button>
          </div>
        )}
        
        {loading ? (
          <div className="loading">
            <p>Loading service centers...</p>
          </div>
        ) : (() => {
          const filteredCenters = getFilteredAndSortedServiceCenters();
          return filteredCenters.length > 0 ? (
            <div className="service-centers-grid">
              {filteredCenters.map(renderServiceCenterCard)}
            </div>
          ) : (
            <div className="no-service-centers">
              <h2>No Service Centers Found</h2>
              <p>
                {serviceCenters.length > 0 
                  ? 'No service centers match your current filters. Try adjusting your search criteria.'
                  : 'There are currently no service centers available. Check back later or create a new service center.'
                }
              </p>
              <button onClick={fetchServiceCenters} className="retry-btn">
                <i className="fas fa-redo"></i> Refresh
              </button>
            </div>
          );
        })()}
        
        <div className="filter-summary">
          <p>Active Filters: {Object.values(filters).filter(f => f !== '').length} applied</p>
          <p>Sorting by: {sortBy}</p>
          <p>Showing: {getFilteredAndSortedServiceCenters().length} of {serviceCenters.length} Service Centers</p>
          {serviceCenters.length > 0 && (
            <details style={{ marginTop: '1rem', textAlign: 'left' }}>
              <summary style={{ cursor: 'pointer', color: '#3b82f6' }}>Debug Info</summary>
              <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#6b7280' }}>
                <p>First center ID: {serviceCenters[0]._id}</p>
                <p>First center name: {serviceCenters[0].name}</p>
                <p>First center isActive: {String(serviceCenters[0].isActive)}</p>
                <p>First center picture: {serviceCenters[0].picture || 'No picture'}</p>
              </div>
            </details>
          )}
        </div>
      </main>
      {showBookingModal && (
        <div
          className="booking-modal-overlay"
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
            if (e.target.classList.contains('booking-modal-overlay')) {
              setShowBookingModal(false);
            }
          }}
        >
          <div
            className="booking-modal"
            style={{
              width: '100%',
              maxWidth: 520,
              background: '#fff',
              borderRadius: 8,
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              padding: '1.25rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>Book Service {bookingCenter ? `- ${bookingCenter.name}` : ''}</h3>
              <button
                aria-label="Close"
                onClick={() => setShowBookingModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: 20, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitBooking} className="booking-form">
              <label style={{ display: 'block', marginBottom: 8 }}>
                <span>Service Center</span>
                <input
                  name="center"
                  value={bookingForm.center}
                  onChange={handleBookingInputChange}
                  required
                  style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
                />
              </label>
              <label style={{ display: 'block', marginBottom: 8 }}>
                <span>Service Type</span>
                <select
                  name="serviceType"
                  value={bookingForm.serviceType}
                  onChange={handleBookingInputChange}
                  required
                  style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
                >
                  <option>General Maintenance</option>
                  <option>Engine Repair</option>
                  <option>Brake Service</option>
                  <option>Tire Service</option>
                  <option>Electrical</option>
                  <option>Diagnostic</option>
                </select>
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <label style={{ flex: 1, display: 'block', marginBottom: 8 }}>
                  <span>Date</span>
                  <input
                    type="date"
                    name="date"
                    value={bookingForm.date}
                    onChange={handleBookingInputChange}
                    required
                    style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
                  />
                </label>
                <label style={{ flex: 1, display: 'block', marginBottom: 8 }}>
                  <span>Time</span>
                  <input
                    type="time"
                    name="time"
                    value={bookingForm.time}
                    onChange={handleBookingInputChange}
                    required
                    style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
                  />
                </label>
              </div>
              <label style={{ display: 'block', marginBottom: 8 }}>
                <span>Vehicle Info</span>
                <input
                  name="vehicleInfo"
                  value={bookingForm.vehicleInfo}
                  onChange={handleBookingInputChange}
                  placeholder="e.g., Toyota Corolla 2016 - Blue"
                  style={{ width: '100%', padding: '8px 10px', marginTop: 4 }}
                />
              </label>
              <label style={{ display: 'block', marginBottom: 12 }}>
                <span>Notes</span>
                <textarea
                  name="notes"
                  value={bookingForm.notes}
                  onChange={handleBookingInputChange}
                  placeholder="Any additional details"
                  style={{ width: '100%', padding: '8px 10px', marginTop: 4, minHeight: 80, resize: 'vertical' }}
                />
              </label>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowBookingModal(false)} disabled={bookingSubmitting} style={{ padding: '8px 12px' }}>Cancel</button>
                <button type="submit" disabled={bookingSubmitting} style={{ padding: '8px 12px', background: '#1e3a8a', color: '#fff', border: 'none', borderRadius: 4 }}>
                  {bookingSubmitting ? 'Booking...' : 'Book Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ServiceCenters;
