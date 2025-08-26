import React from 'react';
import { Link } from 'react-router-dom';

function ServiceDashboard() {
  return (
    <div className="service-dashboard">
      <header>
        <nav>
          <div className="logo">
            <h1>Service Center Dashboard</h1>
          </div>
          <div className="nav-links">
            <Link to="/service-appointments" className="appointment-btn">
              Appointment
            </Link>
            <Link to="/logout" className="logout-btn">
              Logout
            </Link>
          </div>
        </nav>
      </header>
      <main>
        <h2>Welcome, Service Center Owner!</h2>
        <p>Manage your service center, view appointments, and update your details.</p>
      </main>
    </div>
  );
}

export default ServiceDashboard;

