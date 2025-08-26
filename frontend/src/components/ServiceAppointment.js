import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/ServiceAppointment.css';

function ServiceAppointment() {
  const [details, setDetails] = useState({
    name: '',
    address: '',
    town: '',
    phone: '',
    description: '',
    services: [],
    hours: '',
    picture: null,
    picturePreview: '',
  });
  const [serviceInput, setServiceInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [requestCreated, setRequestCreated] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'picture' && files && files[0]) {
      const file = files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setDetails(prev => ({ ...prev, picture: file, picturePreview: reader.result }));
      };
      reader.readAsDataURL(file);
    } else if (name === 'services') {
      setServiceInput(value);
    } else {
      setDetails({ ...details, [name]: value });
    }
  };

  const handleAddService = (e) => {
    e.preventDefault();
    if (serviceInput.trim() !== '') {
      setDetails(prev => ({ ...prev, services: [...prev.services, serviceInput.trim()] }));
      setServiceInput('');
    }
  };

  const handleRemoveService = (index) => {
    setDetails(prev => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', details.name);
      formData.append('address', details.address);
      formData.append('town', details.town);
      formData.append('phone', details.phone);
      formData.append('description', details.description);
      formData.append('hours', details.hours);
      
      // Add services as JSON string
      formData.append('services', JSON.stringify(details.services));
      
      if (details.picture) {
        formData.append('picture', details.picture);
      }

      const response = await fetch('http://localhost:5000/api/service-centers', {
        method: 'POST',
        body: formData,
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        setSubmitted(true);
        setRequestCreated(true);
        // Store the created service center in localStorage for display
        const result = await response.json();
        console.log('Service center created successfully:', result.data);
        localStorage.setItem('createdServiceCenter', JSON.stringify(result.data));
        
        // Also update the cached service centers list
        const cachedCenters = JSON.parse(localStorage.getItem('cachedServiceCenters') || '[]');
        cachedCenters.unshift(result.data);
        localStorage.setItem('cachedServiceCenters', JSON.stringify(cachedCenters));
        
        // Show success message
        alert('Service center created successfully! You can now view it on the service centers page.');
      } else {
        console.error('Failed to create service center');
        const errorData = await response.json().catch(() => ({}));
        console.error('Error details:', errorData);
        alert('Failed to create service center. Please try again.');
      }
    } catch (error) {
      console.error('Error creating service center:', error);
    }
  };

  const handleEdit = () => {
    setSubmitted(false);
  };

  const handleDelete = () => {
    setDetails({
      name: '',
      address: '',
      town: '',
      phone: '',
      description: '',
      services: [],
      hours: '',
      picture: null,
      picturePreview: '',
    });
    setSubmitted(false);
    setServiceInput('');
  };

  return (
    <div className="service-appointment-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1>Service Center Details</h1>
        <button 
          type="button"
          onClick={() => navigate('/service-centers')}
          style={{
            background: '#1e3a8a',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            padding: '0.7rem 1.5rem',
            fontWeight: 600,
            cursor: 'pointer',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <i className="fas fa-tools"></i>
          Service Centers
        </button>
      </div>
      <form onSubmit={handleSubmit} className="service-center-form">
        <label>
          Center Name:
          <input type="text" name="name" value={details.name} onChange={handleChange} required />
        </label>
        <label>
          Address:
          <input type="text" name="address" value={details.address} onChange={handleChange} required />
        </label>
        <label>
          Town:
          <input type="text" name="town" value={details.town} onChange={handleChange} required />
        </label>
        <label>
          Phone:
          <input type="text" name="phone" value={details.phone} onChange={handleChange} required />
        </label>
        <label>
          Description:
          <textarea name="description" value={details.description} onChange={handleChange} />
        </label>
        <label>
          Services Offered:
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
            <input
              type="text"
              name="services"
              value={serviceInput}
              onChange={handleChange}
              placeholder="e.g. Oil Change, Brake Service"
            />
            <button type="button" onClick={handleAddService} style={{ padding: '0.5rem 1rem', background: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Add
            </button>
          </div>
          <ul style={{ listStyle: 'disc', paddingLeft: '1.5rem', margin: 0 }}>
            {details.services.map((service, idx) => (
              <li key={idx} style={{ marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {service}
                <button type="button" onClick={() => handleRemoveService(idx)} style={{ background: 'transparent', color: '#e53e3e', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }} title="Remove">&times;</button>
              </li>
            ))}
          </ul>
        </label>
        <label>
          Working Hours:
          <input type="text" name="hours" value={details.hours} onChange={handleChange} placeholder="e.g. 9am - 6pm" />
        </label>
        <label>
          Picture Upload:
          <input type="file" name="picture" accept="image/*" onChange={handleChange} />
        </label>
        {details.picturePreview && (
          <div style={{ margin: '1rem 0', position: 'relative', display: 'inline-block' }}>
            <img src={details.picturePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
            <button
              type="button"
              onClick={() => setDetails(prev => ({ ...prev, picture: null, picturePreview: '' }))}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                background: 'rgba(30,58,138,0.85)',
                color: '#fff',
                border: 'none',
                borderRadius: '50%',
                width: 32,
                height: 32,
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
              }}
              aria-label="Delete picture"
            >
              &times;
            </button>
          </div>
        )}
        <button type="submit">Save Details</button>
      </form>
      {submitted && (
        <div className="service-center-details">
          <h2>Your Service Center Details</h2>
          <p><strong>Name:</strong> {details.name}</p>
          <p><strong>Address:</strong> {details.address}</p>
          <p><strong>Town:</strong> {details.town}</p>
          <p><strong>Phone:</strong> {details.phone}</p>
          <p><strong>Description:</strong> {details.description}</p>
          <p><strong>Services:</strong> {details.services.join(', ')}</p>
          <p><strong>Working Hours:</strong> {details.hours}</p>
          {details.picturePreview && (
            <div style={{ margin: '1rem 0' }}>
              <img src={details.picturePreview} alt="Service Center" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
            </div>
          )}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              onClick={handleEdit}
              style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.7rem 1.5rem', fontWeight: 600, cursor: 'pointer' }}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              style={{ background: '#e53e3e', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.7rem 1.5rem', fontWeight: 600, cursor: 'pointer' }}
            >
              Delete
            </button>
          </div>
          {requestCreated && (
            <div style={{ marginTop: '1.5rem', color: '#16a34a', fontWeight: 600, fontSize: '1.1rem' }}>
              Request created!
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ServiceAppointment; 