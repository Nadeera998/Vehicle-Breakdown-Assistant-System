import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Services.css';
import { AppointmentContext } from '../App';
import { useContext } from 'react';
import axios from 'axios';

function Services() {
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  const [reviews, setReviews] = useState([
    {
      name: 'Ramesh Senanayake',
      avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
      rating: 5,
      comment: 'Excellent service! The booking process was smooth, and the mechanics were professional.'
    }
  ]);
  const [reviewForm, setReviewForm] = useState({ name: '', rating: 5, comment: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const { setAppointments } = useContext(AppointmentContext);
  const [bookingForm, setBookingForm] = useState({ date: '', time: '', serviceType: '' });
  const [appointments, setAppointmentsLocal] = useState([]);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Fetch appointments on component mount
  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/appointments');
      setAppointmentsLocal(response.data);
      setAppointments(response.data); // update context
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
    }
  };

  const handleBooking = (serviceName) => {
    setSelectedService(serviceName);
    setShowModal(true);
  };

  const handleReviewChange = (e) => {
    const { name, value } = e.target;
    setReviewForm(prev => ({ ...prev, [name]: value }));
  };

  const handleStarClick = (star) => {
    setReviewForm(prev => ({ ...prev, rating: star }));
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    setReviews([
      {
        name: reviewForm.name || 'Anonymous',
        avatar: `https://randomuser.me/api/portraits/men/${Math.floor(Math.random()*50)+1}.jpg`,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      },
      ...reviews
    ]);
    setReviewForm({ name: '', rating: 5, comment: '' });
    setShowReviewForm(false);
  };

  const handleBookingFormChange = (e) => {
    const { name, value } = e.target;
    setBookingForm(prev => ({ ...prev, [name]: value }));
  };

  const handleBookingFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/appointments', {
        center: selectedService,
        date: bookingForm.date,
        time: bookingForm.time,
        serviceType: bookingForm.serviceType,
      });
      setBookingForm({ date: '', time: '', serviceType: '' });
      setShowModal(false);
      fetchAppointments(); // Refresh the appointments list
      alert('Booking created successfully!');
    } catch (err) {
      alert('Failed to create appointment');
    }
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointment(appointment);
    setBookingForm({
      date: appointment.date,
      time: appointment.time,
      serviceType: appointment.serviceType
    });
    setSelectedService(appointment.center);
    setShowEditModal(true);
  };

  const handleUpdateAppointment = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/appointments/${editingAppointment._id}`, {
        center: selectedService,
        date: bookingForm.date,
        time: bookingForm.time,
        serviceType: bookingForm.serviceType,
      });
      setBookingForm({ date: '', time: '', serviceType: '' });
      setShowEditModal(false);
      setEditingAppointment(null);
      fetchAppointments(); // Refresh the appointments list
      alert('Booking updated successfully!');
    } catch (err) {
      alert('Failed to update appointment');
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    if (window.confirm('Are you sure you want to delete this booking?')) {
      try {
        await axios.delete(`http://localhost:5000/api/appointments/${appointmentId}`);
        fetchAppointments(); // Refresh the appointments list
        alert('Booking deleted successfully!');
      } catch (err) {
        alert('Failed to delete appointment');
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="services-page">
      {/* Navigation Bar */}
      <header>
        <nav>
          <div className="logo">
            <h1>RoadGuard</h1>
          </div>
          <ul className="nav-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/services" className="active">Services</Link></li>
            <li><Link to="/shop-now">Shop Now</Link></li>
            <li><Link to="/service-centers?source=home">Service Centers</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
          <div className="nav-buttons">
            
            <Link to="/login" className="login-btn">Login</Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="services-hero">
        <div className="hero-content">
          <h1>Reliable Services for Your Vehicle Needs</h1>
          <p>Book trusted service centers with ease</p>
          <div className="hero-buttons">
            <button className="primary-btn" onClick={() => document.getElementById('service-centers').scrollIntoView()}>
              <i className="fas fa-tools"></i>
              Book Service
            </button>
          </div>
        </div>
      </section>

      {/* Service Center Booking Section */}
      <section id="service-centers" className="service-centers">
        <div className="section-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h2 style={{ textAlign: 'center', width: '100%' }}>Book a Service Center</h2>
          <p style={{ textAlign: 'center', width: '100%' }}>Find and book appointments at trusted service centers near you</p>
        </div>

        <div className="search-filters">
          <div className="search-bar">
            <i className="fas fa-search"></i>
            <input type="text" placeholder="Enter your location..." />
          </div>
          
          <div className="filters">
            <select id="serviceType">
              <option value="">Service Type</option>
              <option value="oil-change">Oil Change</option>
              <option value="engine-repair">Engine Repair</option>
              <option value="tire">Tire Services</option>
              <option value="brake">Brake Service</option>
            </select>

            <select id="rating">
              <option value="">Rating</option>
              <option value="4">4+ Stars</option>
              <option value="3">3+ Stars</option>
            </select>

            <select id="availability">
              <option value="">Availability</option>
              <option value="today">Today</option>
              <option value="tomorrow">Tomorrow</option>
              <option value="week">This Week</option>
            </select>
          </div>
        </div>

        <div className="service-centers-grid">
          <div className="service-center-card">
            <img src="https://images.unsplash.com/photo-1486006920555-c77dcf18193c" alt="Auto Service Center" />
            <div className="card-content">
              <h3>Premium Auto Care</h3>
              <div className="rating">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star-half-alt"></i>
                <span>(128 reviews)</span>
              </div>
              <p className="location"><i className="fas fa-map-marker-alt"></i> 2.5 miles away</p>
              <div className="services-offered">
                <span>Oil Change</span>
                <span>Brake Service</span>
                <span>Engine Repair</span>
              </div>
              <button className="book-btn" onClick={() => handleBooking('Premium Auto Care')}>
                Book Appointment
              </button>
            </div>
          </div>
          {/* Add more service center cards as needed */}
        </div>

        {/* My Bookings Section */}
        <div className="my-bookings-section" style={{ marginTop: '3rem' }}>
          <div className="section-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <h2 style={{ textAlign: 'center', width: '100%' }}>My Bookings</h2>
            <p style={{ textAlign: 'center', width: '100%' }}>Manage your service appointments</p>
          </div>

          {appointments.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
              <p>No bookings found. Book your first appointment above!</p>
            </div>
          ) : (
            <div className="bookings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
              {appointments.map((appointment) => (
                <div key={appointment._id} className="booking-card" style={{ 
                  background: '#fff', 
                  borderRadius: '10px', 
                  padding: '1.5rem', 
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, color: '#1e3a8a' }}>{appointment.center}</h3>
                    <span style={{ 
                      padding: '0.25rem 0.75rem', 
                      borderRadius: '20px', 
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      backgroundColor: appointment.status === 'ACCEPTED' ? '#dcfce7' : 
                                    appointment.status === 'REJECTED' ? '#fee2e2' : '#fef3c7',
                      color: appointment.status === 'ACCEPTED' ? '#166534' : 
                           appointment.status === 'REJECTED' ? '#dc2626' : '#d97706'
                    }}>
                      {appointment.status}
                    </span>
                  </div>
                  
                  <div style={{ marginBottom: '1rem' }}>
                    <p style={{ margin: '0.5rem 0', color: '#374151' }}>
                      <strong>Date:</strong> {formatDate(appointment.date)}
                    </p>
                    <p style={{ margin: '0.5rem 0', color: '#374151' }}>
                      <strong>Time:</strong> {formatTime(appointment.time)}
                    </p>
                    <p style={{ margin: '0.5rem 0', color: '#374151' }}>
                      <strong>Service:</strong> {appointment.serviceType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => handleEditAppointment(appointment)}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        backgroundColor: '#1e3a8a',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                      }}
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteAppointment(appointment._id)}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        backgroundColor: '#dc2626',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Reviews Section */}
      <section className="reviews-section">
        <div className="section-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h2 style={{ textAlign: 'center', width: '100%' }}>Customer Reviews</h2>
          <p style={{ textAlign: 'center', width: '100%' }}>What our customers say about our services</p>
          <button className="primary-btn" style={{ marginTop: '1rem', width: 'fit-content' }} onClick={() => setShowReviewForm(v => !v)}>
            {showReviewForm ? 'Cancel' : 'Add Review'}
          </button>
        </div>
        {showReviewForm && (
          <form className="review-form" onSubmit={handleReviewSubmit} style={{ maxWidth: 400, margin: '1.5rem auto', background: '#fff', borderRadius: 10, boxShadow: '0 2px 8px rgba(30,58,138,0.08)', padding: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: 10 }}>
              Name:
              <input type="text" name="name" value={reviewForm.name} onChange={handleReviewChange} style={{ width: '100%', padding: '0.5rem', borderRadius: 6, border: '1px solid #bfc9d9', marginTop: 4 }} />
            </label>
            <label style={{ display: 'block', marginBottom: 10 }}>
              Rating:
              <div style={{ fontSize: 24, color: '#f59e0b', marginTop: 4 }}>
                {[1,2,3,4,5].map(star => (
                  <span key={star} style={{ cursor: 'pointer' }} onClick={() => handleStarClick(star)}>
                    {reviewForm.rating >= star ? '★' : '☆'}
                  </span>
                ))}
              </div>
            </label>
            <label style={{ display: 'block', marginBottom: 10 }}>
              Comment:
              <textarea name="comment" value={reviewForm.comment} onChange={handleReviewChange} style={{ width: '100%', padding: '0.5rem', borderRadius: 6, border: '1px solid #bfc9d9', marginTop: 4, minHeight: 60 }} required />
            </label>
            <button type="submit" className="primary-btn" style={{ width: '100%', marginTop: 10 }}>Submit Review</button>
          </form>
        )}
        <div className="reviews-slider">
          {reviews.map((review, idx) => (
            <div className="review-card" key={idx}>
              <div className="reviewer-info">
                <img src={review.avatar} alt={review.name} />
                <div>
                  <h4>{review.name}</h4>
                  <div className="rating" style={{ color: '#f59e0b', fontSize: 18 }}>
                    {[1,2,3,4,5].map(star => (
                      <span key={star}>{review.rating >= star ? '★' : '☆'}</span>
                    ))}
                  </div>
                </div>
              </div>
              <p className="review-text">{review.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Booking Modal */}
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <span className="close-modal" onClick={() => setShowModal(false)}>&times;</span>
            <h2>Book Appointment - {selectedService}</h2>
            <form id="bookingForm" onSubmit={handleBookingFormSubmit}>
              <div className="form-group">
                <label>Select Date</label>
                <input type="date" name="date" value={bookingForm.date} onChange={handleBookingFormChange} required />
              </div>
              <div className="form-group">
                <label>Select Time</label>
                <select name="time" value={bookingForm.time} onChange={handleBookingFormChange} required>
                  <option value="">Choose time slot</option>
                  <option value="9:00">9:00 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="13:00">1:00 PM</option>
                  <option value="14:00">2:00 PM</option>
                  <option value="15:00">3:00 PM</option>
                  <option value="16:00">4:00 PM</option>
                </select>
              </div>
              <div className="form-group">
                <label>Service Type</label>
                <select name="serviceType" value={bookingForm.serviceType} onChange={handleBookingFormChange} required>
                  <option value="">Select service</option>
                  <option value="oil-change">Oil Change</option>
                  <option value="brake">Brake Service</option>
                  <option value="engine-repair">Engine Repair</option>
                  <option value="tire">Tire Services</option>
                </select>
              </div>
              <button type="submit" className="submit-btn">Confirm Booking</button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Booking Modal */}
      {showEditModal && (
        <div className="modal">
          <div className="modal-content">
            <span className="close-modal" onClick={() => {
              setShowEditModal(false);
              setEditingAppointment(null);
              setBookingForm({ date: '', time: '', serviceType: '' });
            }}>&times;</span>
            <h2>Edit Appointment - {selectedService}</h2>
            <form id="editBookingForm" onSubmit={handleUpdateAppointment}>
              <div className="form-group">
                <label>Select Date</label>
                <input type="date" name="date" value={bookingForm.date} onChange={handleBookingFormChange} required />
              </div>
              <div className="form-group">
                <label>Select Time</label>
                <select name="time" value={bookingForm.time} onChange={handleBookingFormChange} required>
                  <option value="">Choose time slot</option>
                  <option value="9:00">9:00 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="13:00">1:00 PM</option>
                  <option value="14:00">2:00 PM</option>
                  <option value="15:00">3:00 PM</option>
                  <option value="16:00">4:00 PM</option>
                </select>
              </div>
              <div className="form-group">
                <label>Service Type</label>
                <select name="serviceType" value={bookingForm.serviceType} onChange={handleBookingFormChange} required>
                  <option value="">Select service</option>
                  <option value="oil-change">Oil Change</option>
                  <option value="brake">Brake Service</option>
                  <option value="engine-repair">Engine Repair</option>
                  <option value="tire">Tire Services</option>
                </select>
              </div>
              <button type="submit" className="submit-btn">Update Booking</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Services; 