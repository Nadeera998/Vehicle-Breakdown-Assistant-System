import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/login.css';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', formData);
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userRole', response.data.user.role);

      // Handle different role-based redirections
      switch (response.data.user.role) {
        case 'admin':
          navigate('/admin-dashboard');
          break;
        case 'Vehicle Owner':
          navigate('/home');
          break;
        case 'Spare Parts Shop Owner':
          navigate('/spare-parts-shop');
          break;
        case 'Service Center Owner':
          navigate('/emergency-services');
          break;
        default:
          navigate('/home');
      }
      
    } catch (error) {
      setError(error.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="background-overlay"></div>
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>
      
      <div className="login-content">
        <div className="login-form-container">
          <div className="logo-section">
            <div className="logo-icon">🚗</div>
            <h1 className="title">RoadGuard</h1>
            <p className="tagline">Your trusted automotive companion</p>
          </div>
          
          <div className="form-header">
            <h2 className="subtitle">Welcome Back</h2>
            <p className="form-description">Sign in to access your account and continue your journey</p>
          </div>
          
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <button type="submit" className="login-button">
              <span className="button-text">Sign In</span>
              <span className="button-icon">→</span>
            </button>
          </form>

          <div className="signup-section">
            <p className="signup-link">
              Don't have an account? <Link to="/signup" className="signup-link-text">Create Account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login; 