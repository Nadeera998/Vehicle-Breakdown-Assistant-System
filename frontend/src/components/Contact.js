import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Contact.css';

function Contact() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [chatOpen, setChatOpen] = useState(true);
  const [messages, setMessages] = useState([
    { type: 'bot', text: 'Hello! How can we help you today?' }
  ]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    // Initialize Google Map
    const initMap = () => {
      const location = { lat: 40.7128, lng: -74.0060 }; // New York coordinates
      const mapInstance = new window.google.maps.Map(document.getElementById('map'), {
        zoom: 15,
        center: location
      });

      new window.google.maps.Marker({
        position: location,
        map: mapInstance,
        title: 'RoadGuard Office'
      });
    };

    // Load Google Maps script
    if (!window.google) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}`;
      script.async = true;
      script.defer = true;
      script.onload = initMap;
      document.head.appendChild(script);
    } else {
      initMap();
    }
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[\d\s-]{10,}$/;

    if (!emailRegex.test(formData.email)) {
      alert('Please enter a valid email address');
      return;
    }

    if (!phoneRegex.test(formData.phone)) {
      alert('Please enter a valid phone number');
      return;
    }

    // Show success message
    alert('Thank you for your message. We will get back to you soon!');
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    });
  };

  const sendChatMessage = () => {
    if (newMessage.trim()) {
      setMessages([
        ...messages,
        { type: 'user', text: newMessage.trim() }
      ]);
      setNewMessage('');

      // Simulate bot response
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          { type: 'bot', text: "Thank you for your message. An agent will respond shortly." }
        ]);
      }, 1000);
    }
  };

  const toggleFAQ = (index) => {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach((item, i) => {
      if (i === index) {
        item.classList.toggle('active');
      } else {
        item.classList.remove('active');
      }
    });
  };

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="hero-content">
          <h1>Get in Touch with Us</h1>
          <p>We're here to help 24/7. Reach out for quick and reliable support.</p>
        </div>
      </section>

      <div className="contact-container">
        {/* About Section */}
        <section className="about-section">
          <div className="about-content">
            <div className="about-text">
              <h2>About RoadGuard</h2>
              <p className="about-subtitle">Your Trusted Partner in Roadside Assistance Since 2010</p>
              <div className="about-description">
                <p>
                  RoadGuard has been at the forefront of roadside assistance services, providing reliable, 
                  professional help to motorists across the nation. With over a decade of experience, 
                  we've built a reputation for excellence, safety, and customer satisfaction.
                </p>
                <p>
                  Our mission is simple: to get you back on the road safely and quickly, no matter where 
                  you are or what time it is. We understand that breakdowns don't happen on schedule, 
                  which is why our dedicated team of certified technicians is available 24/7.
                </p>
              </div>
              
              <div className="about-stats">
                <div className="stat-item">
                  <div className="stat-number">500K+</div>
                  <div className="stat-label">Happy Customers</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">24/7</div>
                  <div className="stat-label">Service Available</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">15min</div>
                  <div className="stat-label">Average Response</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">50+</div>
                  <div className="stat-label">Cities Covered</div>
                </div>
              </div>
            </div>
            
            <div className="about-image">
              <img 
                src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80" 
                alt="RoadGuard Team" 
              />
            </div>
          </div>
          
          <div className="about-features">
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-shield-alt"></i>
              </div>
              <h3>Safety First</h3>
              <p>All our technicians are certified and follow strict safety protocols to ensure your protection.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-clock"></i>
              </div>
              <h3>24/7 Availability</h3>
              <p>Emergency assistance available round the clock, because breakdowns don't wait for business hours.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-map-marker-alt"></i>
              </div>
              <h3>Nationwide Coverage</h3>
              <p>Extensive network of service providers ensuring help is never too far away.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <i className="fas fa-tools"></i>
              </div>
              <h3>Expert Technicians</h3>
              <p>Highly trained professionals equipped with the latest tools and diagnostic equipment.</p>
            </div>
          </div>
        </section>

        <section className="contact-form-section">
          <div className="form-header">
            <i className="fas fa-car-side"></i>
            <h2>Send Us a Message</h2>
            <p>We're here to assist you with any vehicle-related concerns</p>
          </div>
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                required
              />
            </div>
            {/* Add other form fields similarly */}
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                rows="5"
                value={formData.message}
                onChange={handleInputChange}
                required
              ></textarea>
            </div>
            <button type="submit" className="submit-btn">
              <i className="fas fa-paper-plane"></i>
              Send Message
            </button>
          </form>
        </section>

        {/* Contact Info Section */}
        <section className="contact-info-section">
          <div className="info-card">
            <h3><i className="fas fa-phone"></i> Emergency Contact</h3>
            <p>24/7 Roadside Assistance</p>
            <a href="tel:1800ROADHELP">1-800-ROAD-HELP</a>
          </div>
          <div className="info-card">
            <h3><i className="fas fa-envelope"></i> Email Us</h3>
            <p>Customer Support</p>
            <a href="mailto:support@roadguard.com">support@roadguard.com</a>
          </div>
          <div className="info-card">
            <h3><i className="fas fa-clock"></i> Working Hours</h3>
            <p>Emergency Service: 24/7</p>
            <p>Office Hours: Mon-Fri, 9AM-6PM</p>
          </div>
          <div className="info-card">
            <h3><i className="fas fa-map-marker-alt"></i> Visit Us</h3>
            <p>123 Service Road, Automotive District</p>
            <p>New York, NY 10001</p>
          </div>
        </section>

        {/* Map Section */}
        <section className="map-section">
          <div id="map" className="google-map"></div>
        </section>

        {/* FAQ Section */}
        <section className="faq-section">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-container">
            <div className="faq-item">
              <div className="faq-question" onClick={() => toggleFAQ(0)}>
                <h3>How quickly can I expect assistance?</h3>
                <i className="fas fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                <p>We typically arrive within 30-45 minutes of your request, depending on your location and traffic conditions.</p>
              </div>
            </div>
            <div className="faq-item">
              <div className="faq-question" onClick={() => toggleFAQ(1)}>
                <h3>What types of vehicles do you service?</h3>
                <i className="fas fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                <p>We service all types of passenger vehicles, including cars, SUVs, vans, and light trucks. For heavy vehicles, please contact our specialized commercial division.</p>
              </div>
            </div>
            <div className="faq-item">
              <div className="faq-question" onClick={() => toggleFAQ(2)}>
                <h3>Do you offer roadside tire replacement?</h3>
                <i className="fas fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                <p>Yes, we provide roadside tire replacement services. Our technicians carry common tire sizes and can help with spare tire installation or temporary repairs.</p>
              </div>
            </div>
            <div className="faq-item">
              <div className="faq-question" onClick={() => toggleFAQ(3)}>
                <h3>What areas do you cover?</h3>
                <i className="fas fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                <p>We provide service throughout the greater metropolitan area and surrounding suburbs. For specific coverage details, please enter your location in our service area checker.</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Live Chat Widget */}
      <div className="chat-widget">
        <div className="chat-header">
          <h3>Live Support</h3>
          <button onClick={() => setChatOpen(!chatOpen)}>
            <i className={`fas fa-${chatOpen ? 'minus' : 'plus'}`}></i>
          </button>
        </div>
        {chatOpen && (
          <div className="chat-body">
            <div className="chat-messages">
              {messages.map((msg, index) => (
                <div key={index} className={`message ${msg.type}`}>
                  {msg.text}
                </div>
              ))}
            </div>
            <div className="chat-input">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
              />
              <button onClick={sendChatMessage}>
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Contact; 