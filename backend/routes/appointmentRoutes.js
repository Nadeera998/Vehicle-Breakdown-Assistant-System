const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');

// Get all appointments
router.get('/', appointmentController.getAllAppointments);

// Create appointment
router.post('/', appointmentController.createAppointment);

// Get today's appointments
router.get('/today', appointmentController.getTodaysAppointments);

// Update appointment by ID
router.put('/:id', appointmentController.updateAppointment);

// Delete appointment by ID
router.delete('/:id', appointmentController.deleteAppointment);

// Update appointment status by ID
router.put('/:id/status', appointmentController.updateAppointmentStatus);

module.exports = router; 