# Service Centers Feature

This feature allows users to create service center profiles and view them on the service centers page.

## How it works

### 1. Creating a Service Center
- Navigate to `/service-appointments` page
- Fill out the form with service center details:
  - Center Name
  - Address
  - Town
  - Phone
  - Description
  - Services Offered (can add multiple services)
  - Working Hours
  - Picture Upload
- Submit the form to create the service center

### 2. Viewing Service Centers
- Navigate to the service centers page
- All created service centers will be displayed as cards
- Each card shows:
  - Service center image (or placeholder if no image)
  - Name, location, phone
  - Description
  - Services offered
  - Working hours
  - Contact and Book Service buttons

### 3. Backend Integration
- New `ServiceCenter` model created
- API endpoints for CRUD operations
- File upload support for images
- Authentication required for creating/editing

## API Endpoints

- `POST /api/service-centers` - Create new service center
- `GET /api/service-centers` - Get all service centers
- `GET /api/service-centers/:id` - Get specific service center
- `PUT /api/service-centers/:id` - Update service center
- `DELETE /api/service-centers/:id` - Delete service center

## Files Modified/Created

### Backend
- `models/ServiceCenter.js` - New model
- `controllers/serviceCenterController.js` - New controller
- `routes/serviceCenterRoutes.js` - New routes
- `server.js` - Added service center routes

### Frontend
- `components/ServiceAppointment.js` - Updated to send data to backend
- `components/ServiceCenters.js` - Updated to display service center cards
- `styles/ServiceCenters.css` - Added styles for service center cards

## Setup Requirements

1. Ensure backend server is running on port 5000
2. User must be authenticated (have valid JWT token)
3. Backend must have access to `public/uploads` directory for image storage
4. MongoDB connection must be established

## Usage Flow

1. User logs in to get authentication token
2. User navigates to service appointment page
3. User fills out service center form
4. Form submits to backend API
5. Service center is saved to database
6. User can navigate to service centers page to see their created center
7. All users can view all service centers on the service centers page

