import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function BookService() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const prefillCenter = params.get('center') || '';

  const [form, setForm] = useState({
    center: prefillCenter,
    date: '',
    time: '',
    serviceType: 'General Maintenance',
    vehicleInfo: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (prefillCenter) {
      setForm((prev) => ({ ...prev, center: prefillCenter }));
    }
  }, [prefillCenter]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.center || !form.date || !form.time || !form.serviceType) {
      alert('Please fill all required fields');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('http://localhost:5000/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          center: form.center,
          date: form.date,
          time: form.time,
          serviceType: form.serviceType,
          vehicleInfo: form.vehicleInfo,
          notes: form.notes
        })
      });
      if (res.ok) {
        navigate('/emergency-services');
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.error('Create appointment error:', errorData);
        alert('Failed to create appointment');
      }
    } catch (err) {
      console.error('Create appointment network error:', err);
      alert('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="service-appointment-page" style={{ maxWidth: 720, margin: '0 auto', padding: '24px' }}>
      <h1 style={{ marginBottom: 16 }}>Book Service</h1>
      <form onSubmit={handleSubmit} className="service-center-form">
        <label>
          Service Center
          <input name="center" value={form.center} onChange={handleChange} required />
        </label>
        <label>
          Service Type
          <select name="serviceType" value={form.serviceType} onChange={handleChange} required>
            <option>General Maintenance</option>
            <option>Engine Repair</option>
            <option>Brake Service</option>
            <option>Tire Service</option>
            <option>Electrical</option>
            <option>Diagnostic</option>
          </select>
        </label>
        <label>
          Date
          <input type="date" name="date" value={form.date} onChange={handleChange} required />
        </label>
        <label>
          Time
          <input type="time" name="time" value={form.time} onChange={handleChange} required />
        </label>
        <label>
          Vehicle Info
          <input name="vehicleInfo" value={form.vehicleInfo} onChange={handleChange} placeholder="e.g., Toyota Corolla 2016 - Blue" />
        </label>
        <label>
          Notes
          <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Any additional details" />
        </label>
        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
          <button type="button" onClick={() => navigate(-1)} disabled={submitting}>Cancel</button>
          <button type="submit" disabled={submitting}>{submitting ? 'Booking...' : 'Book Appointment'}</button>
        </div>
      </form>
    </div>
  );
}

export default BookService;



