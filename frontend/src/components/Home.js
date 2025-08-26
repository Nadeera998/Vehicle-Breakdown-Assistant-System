import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Home.css';

function Home() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);

  useEffect(() => {
    // Load messages from localStorage
    const savedMessages = JSON.parse(localStorage.getItem('appointment_messages') || '[]');
    setMessages(savedMessages);
  }, []);

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
  };

  const handleReply = (message) => {
    setReplyingTo(message);
  };

  const sendReply = () => {
    if (!replyText.trim() || !replyingTo) return;
    
    const reply = {
      id: Date.now(),
      appointmentId: replyingTo.appointmentId,
      appointmentCenter: replyingTo.appointmentCenter,
      appointmentDate: replyingTo.appointmentDate,
      appointmentTime: replyingTo.appointmentTime,
      appointmentServiceType: replyingTo.appointmentServiceType,
      message: replyText,
      sender: 'user',
      timestamp: new Date().toISOString(),
      status: 'sent',
      isReply: true,
      originalMessageId: replyingTo.id
    };
    
    const updatedMessages = [...messages, reply];
    setMessages(updatedMessages);
    localStorage.setItem('appointment_messages', JSON.stringify(updatedMessages));
    
    setReplyText('');
    setReplyingTo(null);
  };

  const deleteMessage = (messageId) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      const updatedMessages = messages.filter(msg => msg.id !== messageId);
      setMessages(updatedMessages);
      localStorage.setItem('appointment_messages', JSON.stringify(updatedMessages));
    }
  };
  return (
    <div className="home-page">
      <header>
        <nav>
          <div className="logo">
            <h1>RoadGuard</h1>
          </div>
          <ul className="nav-links">
            <li><a href="#home">Home</a></li>
            <li><Link to="/service-centers?source=home">Service Centers</Link></li>
            <li><Link to="/contact">About</Link></li>
          </ul>
          <div className="nav-buttons">
            <div className="notification-bell" onClick={handleBellClick}>
              <i className="fas fa-bell"></i>
              {messages.length > 0 && (
                <span className="notification-badge" style={{
                  position: 'absolute',
                  top: '-5px',
                  right: '-5px',
                  background: '#e74c3c',
                  color: 'white',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  fontSize: '0.7rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {messages.length}
                </span>
              )}
            </div>
            <Link to="/shop-now" className="shop-now-btn">
              <i className="fas fa-shopping-cart"></i>
              Shop Now
            </Link>
            <Link to="/profile" className="profile-btn">
              <i className="fas fa-user-circle"></i>
              Profile
            </Link>
            <Link to="/login" className="login-btn">Logout</Link>
          </div>
        </nav>
      </header>
      
      {/* Notification Dropdown */}
      {showNotifications && (
        <div
          className="notification-dropdown"
          style={{
            position: 'fixed',
            top: '80px',
            right: '20px',
            width: '400px',
            maxHeight: '500px',
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1001,
            overflow: 'hidden'
          }}
        >
          <div style={{
            padding: '1rem',
            borderBottom: '1px solid #eee',
            background: '#f8f9fa',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Messages ({messages.length})</h3>
            <button
              onClick={() => setShowNotifications(false)}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '18px',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              ×
            </button>
          </div>
          
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {messages.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
                <i className="fas fa-inbox" style={{ fontSize: '2rem', marginBottom: '1rem', display: 'block' }}></i>
                <p>No messages yet</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  style={{
                    padding: '1rem',
                    borderBottom: '1px solid #eee',
                    background: message.sender === 'service-center' ? '#f8f9fa' : '#fff'
                  }}
                >
                  <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <strong style={{ color: '#333' }}>
                        {message.sender === 'service-center' ? 'Service Center' : 'You'}
                      </strong>
                      <span style={{ color: '#666', fontSize: '0.8rem', marginLeft: '0.5rem' }}>
                        {new Date(message.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteMessage(message.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#dc3545',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        padding: '0.25rem',
                        borderRadius: '3px',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseOver={(e) => e.target.style.backgroundColor = '#f8d7da'}
                      onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                      title="Delete message"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                  
                  <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                    <strong>Appointment:</strong> {message.appointmentCenter} - {message.appointmentDate} at {message.appointmentTime}
                  </div>
                  
                  <div style={{ marginBottom: '0.5rem' }}>
                    {message.message}
                  </div>
                  
                  {message.sender === 'service-center' && !message.isReply && (
                    <button
                      onClick={() => handleReply(message)}
                      style={{
                        background: '#007bff',
                        color: 'white',
                        border: 'none',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        cursor: 'pointer'
                      }}
                    >
                      Reply
                    </button>
                  )}
                  
                  {replyingTo && replyingTo.id === message.id && (
                    <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#fff', border: '1px solid #ddd', borderRadius: '4px' }}>
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Type your reply..."
                        style={{
                          width: '100%',
                          minHeight: '60px',
                          padding: '0.5rem',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                          resize: 'vertical',
                          fontSize: '0.9rem',
                          marginBottom: '0.5rem'
                        }}
                      />
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={sendReply}
                          disabled={!replyText.trim()}
                          style={{
                            background: '#28a745',
                            color: 'white',
                            border: 'none',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            opacity: !replyText.trim() ? 0.6 : 1
                          }}
                        >
                          Send Reply
                        </button>
                        <button
                          onClick={() => setReplyingTo(null)}
                          style={{
                            background: '#6c757d',
                            color: 'white',
                            border: 'none',
                            padding: '0.25rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.8rem',
                            cursor: 'pointer'
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
      <section className="hero">
          <div className="hero-content">
            <h1>24/7 Emergency Roadside Assistance</h1>
            <p>Fast, reliable help when you need it most</p>
            <div className="cta-buttons">
              <Link to="/emergency-assistance" className="emergency-btn">
                <i className="fas fa-phone"></i>
                Emergency Assistance
              </Link>
              <button className="join-btn">Join Now</button>
            </div>
          </div>
        </section>
      <main>
        

        <section className="services" id="services">
          <h2>Our Services</h2>
          <div className="service-grid">
            <div className="service-card">
              <div className="service-image">
                <img src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=400&q=80" alt="Battery Service" />
              </div>
              <div className="service-content">
                <i className="fas fa-car-battery"></i>
                <h3>Battery Service</h3>
                <p>Jump-start and battery replacement for all vehicle types</p>
                <ul>
                  <li>Jump-start service</li>
                  <li>Battery testing</li>
                  <li>Battery replacement</li>
                </ul>
              </div>
            </div>
            
            <div className="service-card">
              <div className="service-image">
                <img src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=400&q=80" alt="Fuel Delivery" />
              </div>
              <div className="service-content">
                <i className="fas fa-gas-pump"></i>
                <h3>Fuel Delivery</h3>
                <p>Emergency fuel delivery when you run out of gas</p>
                <ul>
                  <li>Petrol & Diesel delivery</li>
                  <li>Quick response time</li>
                  <li>24/7 availability</li>
                </ul>
              </div>
            </div>
            
            <div className="service-card">
              <div className="service-image">
                <img src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=400&q=80" alt="Mechanical Help" />
              </div>
              <div className="service-content">
                <i className="fas fa-wrench"></i>
                <h3>Mechanical Help</h3>
                <p>On-site repairs and mechanical assistance</p>
                <ul>
                  <li>Engine diagnostics</li>
                  <li>Minor repairs</li>
                  <li>Expert technicians</li>
                </ul>
              </div>
            </div>
            
            <div className="service-card">
              <div className="service-image">
                <img src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=400&q=80" alt="Towing Service" />
              </div>
              <div className="service-content">
                <i className="fas fa-truck"></i>
                <h3>Towing Service</h3>
                <p>24/7 towing to your preferred location</p>
                <ul>
                  <li>Light & heavy towing</li>
                  <li>Flatbed service</li>
                  <li>Nationwide coverage</li>
                </ul>
              </div>
            </div>
            
            <div className="service-card">
              <div className="service-image">
                <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80" alt="Tire Service" />
              </div>
              <div className="service-content">
                <i className="fas fa-tire"></i>
                <h3>Tire Service</h3>
                <p>Emergency tire repair and replacement</p>
                <ul>
                  <li>Flat tire repair</li>
                  <li>Tire replacement</li>
                  <li>Wheel alignment</li>
                </ul>
              </div>
            </div>
            
            <div className="service-card">
              <div className="service-image">
                <img src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=400&q=80" alt="Lockout Service" />
              </div>
              <div className="service-content">
                <i className="fas fa-key"></i>
                <h3>Lockout Service</h3>
                <p>Emergency vehicle lockout assistance</p>
                <ul>
                  <li>Car door unlocking</li>
                  <li>Key replacement</li>
                  <li>Safe entry methods</li>
                </ul>
              </div>
            </div>
            
            <div className="service-card">
              <div className="service-image">
                <img src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=400&q=80" alt="Winching Service" />
              </div>
              <div className="service-content">
                <i className="fas fa-car-crash"></i>
                <h3>Winching Service</h3>
                <p>Vehicle recovery from difficult situations</p>
                <ul>
                  <li>Off-road recovery</li>
                  <li>Stuck vehicle rescue</li>
                  <li>Professional equipment</li>
                </ul>
              </div>
            </div>
            
            <div className="service-card">
              <div className="service-image">
                <img src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=400&q=80" alt="Emergency Diagnostics" />
              </div>
              <div className="service-content">
                <i className="fas fa-tools"></i>
                <h3>Emergency Diagnostics</h3>
                <p>On-site vehicle diagnostic services</p>
                <ul>
                  <li>Computer diagnostics</li>
                  <li>Error code reading</li>
                  <li>Problem identification</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="cta-content">
            <h2>Need Emergency Assistance?</h2>
            <p>Our team is ready to help you 24/7. Don't wait when you're stranded on the road.</p>
            <div className="cta-buttons">
              <Link to="/emergency-assistance" className="cta-emergency-btn">
                <i className="fas fa-phone"></i>
                Request Emergency Help
              </Link>
              <Link to="/services" className="cta-services-btn">
                <i className="fas fa-info-circle"></i>
                Learn More
              </Link>
            </div>
          </div>
        </section>

        <section className="why-us">
          <h2>Why Choose RoadGuard?</h2>
          <div className="features">
            <div className="feature">
              <i className="fas fa-clock"></i>
              <h3>24/7 Availability</h3>
              <p>Round-the-clock emergency assistance</p>
            </div>
            <div className="feature">
              <i className="fas fa-map-marker-alt"></i>
              <h3>Nationwide Coverage</h3>
              <p>Service available across the country</p>
            </div>
            <div className="feature">
              <i className="fas fa-shield-alt"></i>
              <h3>Trusted Service</h3>
              <p>Professional and certified technicians</p>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <h3>RoadGuard</h3>
              <p>Your trusted partner for 24/7 roadside assistance across Sri Lanka.</p>
            </div>
            <div className="contact-info">
              <div className="contact-item">
                <i className="fas fa-phone"></i>
                <div>
                  <strong>Emergency Hotline</strong>
                  <p>+94 112 418 148</p>
                </div>
              </div>
              <div className="contact-item">
                <i className="fas fa-envelope"></i>
                <div>
                  <strong>Email Support</strong>
                  <p>support@roadguard.com</p>
                </div>
              </div>
              <div className="contact-item">
                <i className="fas fa-clock"></i>
                <div>
                  <strong>Service Hours</strong>
                  <p>24/7 Emergency Service</p>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-section">
            <h3>Our Services</h3>
            <ul>
              <li><a href="#services">Battery Service</a></li>
              <li><a href="#services">Fuel Delivery</a></li>
              <li><a href="#services">Towing Service</a></li>
              <li><a href="#services">Tire Service</a></li>
              <li><a href="#services">Lockout Service</a></li>
              <li><a href="#services">Mechanical Help</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul>
              <li><Link to="/emergency-assistance">Emergency Assistance</Link></li>
              <li><Link to="/services">Service Appointments</Link></li>
              <li><Link to="/shop-now">Spare Parts Shop</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><a href="#coverage">Coverage Areas</a></li>
              <li><Link to="/service-centers?source=home">Service Centers</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Support & Info</h3>
            <ul>
              <li><a href="#faq">FAQ</a></li>
              <li><a href="#terms">Terms of Service</a></li>
              <li><a href="#privacy">Privacy Policy</a></li>
              <li><a href="#claims">Claims Process</a></li>
              <li><a href="#safety">Road Safety Tips</a></li>
              <li><a href="#app">Mobile App</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Connect With Us</h3>
            <div className="social-links">
              <a href="#" title="Follow us on Facebook">
                <i className="fab fa-facebook-f"></i>
                <span>Facebook</span>
              </a>
              <a href="#" title="Follow us on Twitter">
                <i className="fab fa-twitter"></i>
                <span>Twitter</span>
              </a>
              <a href="#" title="Follow us on Instagram">
                <i className="fab fa-instagram"></i>
                <span>Instagram</span>
              </a>
              <a href="#" title="Follow us on LinkedIn">
                <i className="fab fa-linkedin-in"></i>
                <span>LinkedIn</span>
              </a>
              <a href="#" title="Watch us on YouTube">
                <i className="fab fa-youtube"></i>
                <span>YouTube</span>
              </a>
            </div>
            <div className="app-download">
              <h4>Download Our App</h4>
              <div className="app-buttons">
                <a href="#" className="app-btn">
                  <i className="fab fa-google-play"></i>
                  <span>Google Play</span>
                </a>
                <a href="#" className="app-btn">
                  <i className="fab fa-apple"></i>
                  <span>App Store</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <div className="footer-bottom-left">
              <p>&copy; 2024 RoadGuard. All rights reserved.</p>
              <p>Licensed by Sri Lanka Transport Authority | ISO 9001:2015 Certified</p>
            </div>
            <div className="footer-bottom-right">
              <div className="certifications">
                <span className="cert-badge">24/7 Service</span>
                <span className="cert-badge">Nationwide Coverage</span>
                <span className="cert-badge">Certified Technicians</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Make sure to export the component
export default Home;