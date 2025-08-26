import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/EmergencyAssistance.css';
import axios from 'axios';

function EmergencyAssistance() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    location: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
    vehicleColor: '',
    breakdownType: 'mechanical',
    notes: '',
    photos: [],
    coordinates: {
      lat: -34.397,
      lng: 150.644
    }
  });

  const [map, setMap] = useState(null);
  const [marker, setMarker] = useState(null);
  const [requests, setRequests] = useState([]);
  const [editingRequest, setEditingRequest] = useState(null);
  const [pendingLocation, setPendingLocation] = useState(null);
  const [serviceCenters, setServiceCenters] = useState([]);
  const [isLocating, setIsLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');

  useEffect(() => {
    // Helper to show error if map fails to load
    const showMapError = (message) => {
      const mapDiv = document.getElementById('map');
      if (mapDiv) {
        mapDiv.innerHTML = `<div style='color:red;text-align:center;padding:2rem;'>${message}</div>`;
      }
    };

    // Initialize Google Maps
    const initMap = () => {
      if (!window.google || !window.google.maps) {
        showMapError('Google Maps failed to load. Please check your API key and internet connection.');
        return;
      }
      const mapDiv = document.getElementById('map');
      if (!mapDiv) return;
      const mapInstance = new window.google.maps.Map(mapDiv, {
        zoom: 15,
        center: formData.coordinates
      });
      const markerInstance = new window.google.maps.Marker({
        position: formData.coordinates,
        map: mapInstance,
        draggable: true
      });
      setMap(mapInstance);
      setMarker(markerInstance);
      markerInstance.addListener('dragend', () => {
        const position = markerInstance.getPosition();
        updateLocation(position.lat(), position.lng());
      });
      
      // Add click listener to map for manual location selection
      mapInstance.addListener('click', (event) => {
        const clickedLocation = event.latLng;
        markerInstance.setPosition(clickedLocation);
        updateLocation(clickedLocation.lat(), clickedLocation.lng());
      });
      // If there was a pending location update, apply it now
      if (pendingLocation) {
        mapInstance.setCenter(pendingLocation);
        markerInstance.setPosition(pendingLocation);
        updateLocation(pendingLocation.lat, pendingLocation.lng);
        setPendingLocation(null);
      }
      // Show nearby service centers
      showNearbyServiceCenters(mapInstance, formData.coordinates);
    };

    // Function to show nearby service centers using Places API
    const showNearbyServiceCenters = (mapInstance, location) => {
      if (!window.google || !window.google.maps || !window.google.maps.places) return;
      const service = new window.google.maps.places.PlacesService(mapInstance);
      const request = {
        location,
        radius: 5000, // 5km
        type: ['car_repair'],
        keyword: 'service center',
      };
      service.nearbySearch(request, (results, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK) {
          setServiceCenters(results);
          results.forEach(place => {
            const placeMarker = new window.google.maps.Marker({
              map: mapInstance,
              position: place.geometry.location,
              icon: {
                url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
                scaledSize: new window.google.maps.Size(40, 40)
              }
            });
            const infoWindow = new window.google.maps.InfoWindow({
              content: `<div><strong>${place.name}</strong></div>`
            });
            placeMarker.addListener('click', () => {
              infoWindow.open(mapInstance, placeMarker);
            });
          });
        }
      });
    };

    // Load Google Maps script if not already loaded
    const scriptId = 'google-maps-script';
    if (!window.google || !window.google.maps) {
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}`;
        script.async = true;
        script.defer = true;
        script.onload = initMap;
        script.onerror = () => showMapError('Failed to load Google Maps script. Please check your API key.');
        document.head.appendChild(script);
      } else {
        // If script exists but not loaded yet, add onload handler
        document.getElementById(scriptId).onload = initMap;
        document.getElementById(scriptId).onerror = () => showMapError('Failed to load Google Maps script. Please check your API key.');
      }
    } else {
      initMap();
    }

    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/emergency/my-requests', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(response.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const searchLocation = (address) => {
    if (!address.trim() || !window.google || !window.google.maps) {
      return;
    }
    
    setIsLocating(true);
    setLocationMessage('Searching for location...');
    
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: address }, (results, status) => {
      setIsLocating(false);
      
      if (status === 'OK' && results.length > 0) {
        const location = results[0].geometry.location;
        const lat = location.lat();
        const lng = location.lng();
        
        if (map && marker) {
          map.setCenter(location);
          marker.setPosition(location);
          map.setZoom(16);
        }
        
        setFormData(prev => ({
          ...prev,
          location: results[0].formatted_address,
          coordinates: { lat, lng }
        }));
        
        setLocationMessage(`Location found: ${results[0].formatted_address}`);
        setTimeout(() => setLocationMessage(''), 3000);
      } else {
        setLocationMessage('Location not found. Please try a different address.');
        setTimeout(() => setLocationMessage(''), 5000);
      }
    });
  };

  const updateLocation = (lat, lng) => {
    if (!window.google || !window.google.maps) {
      console.error('Google Maps not loaded');
      // Fallback: set coordinates as location
      setFormData(prev => ({
        ...prev,
        location: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        coordinates: { lat, lng }
      }));
      return;
    }
    
    const geocoder = new window.google.maps.Geocoder();
    
    // Try reverse geocoding with multiple result types for better accuracy
    geocoder.geocode({ 
      location: { lat, lng },
      result_type: ['street_address', 'route', 'sublocality', 'locality']
    }, (results, status) => {
      console.log('Geocoding results:', results);
      console.log('Geocoding status:', status);
      
      if (status === 'OK' && results.length > 0) {
        // Try to get the most specific address
        let bestAddress = results[0].formatted_address;
        
        // Look for a more specific result
        for (let result of results) {
          if (result.types.includes('street_address')) {
            bestAddress = result.formatted_address;
            break;
          }
        }
        
        setFormData(prev => ({
          ...prev,
          location: bestAddress,
          coordinates: { lat, lng }
        }));
        
        console.log('Location updated with address:', bestAddress);
        setLocationMessage(`Address found: ${bestAddress}`);
        setTimeout(() => setLocationMessage(''), 3000);
      } else {
        console.error('Geocoding failed:', status);
        
        // Try alternative geocoding method
        geocoder.geocode({ location: { lat, lng } }, (altResults, altStatus) => {
          if (altStatus === 'OK' && altResults.length > 0) {
            const address = altResults[0].formatted_address;
            setFormData(prev => ({
              ...prev,
              location: address,
              coordinates: { lat, lng }
            }));
            console.log('Location updated with alternative method:', address);
            setLocationMessage(`Address found: ${address}`);
            setTimeout(() => setLocationMessage(''), 3000);
          } else {
            // Final fallback: set coordinates as location
            const coordString = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            setFormData(prev => ({
              ...prev,
              location: coordString,
              coordinates: { lat, lng }
            }));
            console.log('Using coordinates as location:', coordString);
            setLocationMessage('Could not get address, using coordinates');
            setTimeout(() => setLocationMessage(''), 3000);
          }
        });
      }
    });
  };

  const getCurrentLocation = () => {
    setIsLocating(true);
    setLocationMessage('Requesting location access...');
    
    if (navigator.geolocation) {
      // Configure geolocation options for better accuracy
      const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      };
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('Raw position data:', position);
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          
          console.log('Detected coordinates:', pos);
          console.log('Accuracy:', position.coords.accuracy, 'meters');
          
          if (map && marker) {
            map.setCenter(pos);
            marker.setPosition(pos);
            map.setZoom(16); // Zoom in closer for better detail
            
            // Update location with coordinates first, then try to geocode
            setFormData(prev => ({
              ...prev,
              coordinates: pos,
              location: `Detecting address for coordinates: ${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`
            }));
            
            // Try to get the address using reverse geocoding
            updateLocation(pos.lat, pos.lng);
            
            // Show nearby service centers for new location
            if (window.google && window.google.maps && window.google.maps.places) {
              // Remove old service center markers if needed (not tracked here for simplicity)
              // Show new ones
              const service = new window.google.maps.places.PlacesService(map);
              const request = {
                location: pos,
                radius: 5000,
                type: ['car_repair'],
                keyword: 'service center',
              };
              service.nearbySearch(request, (results, status) => {
                if (status === window.google.maps.places.PlacesServiceStatus.OK) {
                  setServiceCenters(results);
                  results.forEach(place => {
                    const placeMarker = new window.google.maps.Marker({
                      map: map,
                      position: place.geometry.location,
                      icon: {
                        url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
                        scaledSize: new window.google.maps.Size(40, 40)
                      }
                    });
                    const infoWindow = new window.google.maps.InfoWindow({
                      content: `<div><strong>${place.name}</strong></div>`
                    });
                    placeMarker.addListener('click', () => {
                      infoWindow.open(map, placeMarker);
                    });
                  });
                }
              });
            }
          } else {
            setPendingLocation(pos);
          }
          
          setIsLocating(false);
          setLocationMessage(`Location detected! Accuracy: ${Math.round(position.coords.accuracy)}m`);
          setTimeout(() => setLocationMessage(''), 4000);
        },
        (error) => {
          console.error('Error getting location:', error);
          setIsLocating(false);
          let errorMessage = 'Error getting your location. Please enter manually.';
          
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied. Please allow location access in your browser settings and try again.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information unavailable. Please check your GPS/network connection.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out. Please try again.';
              break;
            default:
              errorMessage = 'Error getting your location. Please enter manually.';
          }
          
          setLocationMessage(errorMessage);
          setTimeout(() => setLocationMessage(''), 5000);
        },
        options
      );
    } else {
      setIsLocating(false);
      setLocationMessage('Geolocation is not supported by your browser');
      setTimeout(() => setLocationMessage(''), 5000);
    }
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    const photoPreview = document.getElementById('photoPreview');
    photoPreview.innerHTML = '';

    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = document.createElement('img');
          img.src = e.target.result;
          img.className = 'preview-image';
          photoPreview.appendChild(img);
        };
        reader.readAsDataURL(file);
      }
    });

    setFormData(prev => ({
      ...prev,
      photos: files
    }));
  };

  const handleEdit = (request) => {
    setEditingRequest(request);
    setFormData({
      ...request,
      name: request.name || '',
      phoneNumber: request.phoneNumber || '',
      photos: []  // Reset photos since we don't want to show old ones in edit mode
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (requestId) => {
    if (window.confirm('Are you sure you want to delete this request?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/emergency/requests/${requestId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRequests(requests.filter(req => req._id !== requestId));
      } catch (error) {
        console.error('Error deleting request:', error);
        alert('Failed to delete request');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.name || !formData.phoneNumber) {
      alert('Please fill in your name and phone number');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const requestData = {
        name: formData.name,
        phoneNumber: formData.phoneNumber,
        location: formData.location,
        vehicleMake: formData.vehicleMake,
        vehicleModel: formData.vehicleModel,
        vehicleYear: formData.vehicleYear,
        vehicleColor: formData.vehicleColor,
        breakdownType: formData.breakdownType,
        notes: formData.notes
      };

      if (editingRequest) {
        // Update existing request
        await axios.put(
          `http://localhost:5000/api/emergency/requests/${editingRequest._id}`,
          requestData,
          {
            headers: { 
              Authorization: `Bearer ${token}`
            }
          }
        );
        setEditingRequest(null);
      } else {
        // Create new request
        await axios.post(
          'http://localhost:5000/api/emergency/requests',
          requestData,
          {
            headers: { 
              Authorization: `Bearer ${token}`
            }
          }
        );
      }

      // Reset form and refresh requests
      setFormData({
        name: '',
        phoneNumber: '',
        location: '',
        vehicleMake: '',
        vehicleModel: '',
        vehicleYear: '',
        vehicleColor: '',
        breakdownType: 'mechanical',
        notes: '',
        coordinates: {
          lat: -34.397,
          lng: 150.644
        }
      });
      
      fetchRequests();
      alert(editingRequest ? 'Request updated successfully' : 'Request submitted successfully');

    } catch (error) {
      console.error('Error submitting form:', error);
      alert(error.response?.data?.message || 'Error submitting request. Please try again.');
    }
  };

  return (
    <div className="emergency-assistance-container">
      <h1>Request Emergency Assistance</h1>
      
      <form id="assistanceForm" onSubmit={handleSubmit}>
        <div className="location-section">
          <h2>Location</h2>
          <p className="location-instructions">
            <i className="fas fa-info-circle"></i>
            Click "Get Current Location" to automatically detect your position, or click on the map to set a location manually.
          </p>
          <div id="map"></div>
          <button 
            type="button" 
            onClick={getCurrentLocation} 
            className={`location-btn ${isLocating ? 'locating' : ''}`}
            disabled={isLocating}
          >
            {isLocating ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                Detecting Location...
              </>
            ) : (
              <>
                <i className="fas fa-location-arrow"></i>
                Get Current Location
              </>
            )}
          </button>
          <div className="location-input-container">
            <input
              type="text"
              id="manualAddress"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              placeholder="Enter location manually or search for an address"
              required
            />
            <button 
              type="button" 
              className="search-location-btn"
              onClick={() => searchLocation(formData.location)}
              disabled={!formData.location.trim()}
            >
              <i className="fas fa-search"></i>
            </button>
          </div>
          {locationMessage && (
            <div className={`location-message ${locationMessage.includes('successfully') ? 'success' : 'error'}`}>
              <i className={`fas ${locationMessage.includes('successfully') ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
              {locationMessage}
            </div>
          )}
        </div>

        <div className="personal-info-section">
          <h2>Personal Information</h2>
          <div className="form-grid">
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Full Name"
              required
            />
            <input
              type="tel"
              id="phoneNumber"
              value={formData.phoneNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
              placeholder="Phone Number"
              required
            />
          </div>
        </div>

        <div className="vehicle-section">
          <h2>Vehicle Details</h2>
          <div className="form-grid">
            <input
              type="text"
              id="vehicleMake"
              value={formData.vehicleMake}
              onChange={(e) => setFormData(prev => ({ ...prev, vehicleMake: e.target.value }))}
              placeholder="Vehicle Make"
              required
            />
            <input
              type="text"
              id="vehicleModel"
              value={formData.vehicleModel}
              onChange={(e) => setFormData(prev => ({ ...prev, vehicleModel: e.target.value }))}
              placeholder="Vehicle Model"
              required
            />
            <div className="year-picker-container">
              <select
                id="vehicleYear"
                value={formData.vehicleYear}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicleYear: e.target.value }))}
                required
                className="year-select"
              >
                <option value="">Select Year</option>
                {(() => {
                  const currentYear = new Date().getFullYear();
                  const years = [];
                  for (let year = currentYear + 1; year >= 1990; year--) {
                    years.push(year);
                  }
                  return years.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ));
                })()}
              </select>
            </div>
            <input
              type="text"
              id="vehicleColor"
              value={formData.vehicleColor}
              onChange={(e) => setFormData(prev => ({ ...prev, vehicleColor: e.target.value }))}
              placeholder="Color"
              required
            />
          </div>
        </div>

        <div className="breakdown-section">
          <h2>Breakdown Type</h2>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name="breakdownType"
                value="mechanical"
                checked={formData.breakdownType === 'mechanical'}
                onChange={(e) => setFormData(prev => ({ ...prev, breakdownType: e.target.value }))}
              />
              Mechanical
            </label>
            <label>
              <input
                type="radio"
                name="breakdownType"
                value="electrical"
                checked={formData.breakdownType === 'electrical'}
                onChange={(e) => setFormData(prev => ({ ...prev, breakdownType: e.target.value }))}
              />
              Electrical
            </label>
            <label>
              <input
                type="radio"
                name="breakdownType"
                value="flat-tire"
                checked={formData.breakdownType === 'flat-tire'}
                onChange={(e) => setFormData(prev => ({ ...prev, breakdownType: e.target.value }))}
              />
              Flat Tire
            </label>
            <label>
              <input
                type="radio"
                name="breakdownType"
                value="other"
                checked={formData.breakdownType === 'other'}
                onChange={(e) => setFormData(prev => ({ ...prev, breakdownType: e.target.value }))}
              />
              Other
            </label>
          </div>
        </div>

        <div className="additional-info">
          <h2>Additional Information</h2>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="Describe your situation..."
          ></textarea>
          
          <div className="photo-upload">
            <label htmlFor="photos">Upload Photos (optional)</label>
            <input
              type="file"
              id="photos"
              multiple
              accept="image/*"
              onChange={handlePhotoChange}
            />
            <div id="photoPreview" className="photo-preview"></div>
          </div>
        </div>

        <button type="submit" className="submit-btn">
          Request Assistance
        </button>
      </form>

      {/* My Requests Section */}
      <section className="my-requests">
        <h2>My Emergency Requests</h2>
        <div className="requests-grid">
          {requests.map((request) => (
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
                <button 
                  className="edit-btn"
                  onClick={() => handleEdit(request)}
                >
                  <i className="fas fa-edit"></i> Edit
                </button>
                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(request._id)}
                >
                  <i className="fas fa-trash"></i> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default EmergencyAssistance; 