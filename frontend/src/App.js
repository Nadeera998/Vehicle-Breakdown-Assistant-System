import React, { createContext, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './components/Home';
import Login from './components/Login';
import Signup from './components/Signup';
import Services from './components/Services';
import Contact from './components/Contact';
import EmergencyAssistance from './components/EmergencyAssistance';
import EmergencyServices from './components/EmergencyServices';
import AdminDashboard from './components/AdminDashboard';
import SparePartsShop from './components/SparePartsShop';
import ServiceDashboard from './components/ServiceDashboard';
import ServiceAppointment from './components/ServiceAppointment';
import ShopDashboard from './components/ShopDashboard';
import ShopNow from './components/ShopNow';
import Payment from './components/Payment';
import VehicleOwnerProfile from './components/VehicleOwnerProfile';
import ServiceCenters from './components/ServiceCenters';
import './App.css';
import BookService from './components/BookService';

export const AppointmentContext = createContext();

function App() {
  const [appointments, setAppointments] = useState([]);
  return (
    <AppointmentContext.Provider value={{ appointments, setAppointments }}>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/emergency-assistance" element={<EmergencyAssistance />} />
          <Route path="/emergency-services" element={<EmergencyServices />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/spare-parts-shop" element={<SparePartsShop />} />
          <Route path="/home" element={<Home />} />
          <Route path="/service-dashboard" element={<ServiceDashboard />} />
          <Route path="/service-appointments" element={<ServiceAppointment />} />
          <Route path="/shop" element={<ShopDashboard />} />
          <Route path="/shop-now" element={<ShopNow />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/profile" element={<VehicleOwnerProfile />} />
          <Route path="/service-centers" element={<ServiceCenters />} />
          <Route path="/book-service" element={<BookService />} />
        </Routes>
      </Router>
    </AppointmentContext.Provider>
  );
}

export default App;
