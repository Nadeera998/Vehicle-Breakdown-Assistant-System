const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getAllUsers,
  updateUser,
  deleteUser,
  getAllEmergencyRequests,
  updateEmergencyRequest,
  deleteEmergencyRequest,
  getAllAppointments,
  updateAppointment,
  deleteAppointment,
  getAllSpareParts,
  updateSparePart,
  deleteSparePart
} = require('../controllers/adminController');

// User management routes
router.get('/users', protect, getAllUsers);
router.put('/users/:id', protect, updateUser);
router.delete('/users/:id', protect, deleteUser);

// Emergency requests routes
router.get('/emergency-requests', protect, getAllEmergencyRequests);
router.put('/emergency-requests/:id', protect, updateEmergencyRequest);
router.delete('/emergency-requests/:id', protect, deleteEmergencyRequest);

// Appointments routes
router.get('/appointments', protect, getAllAppointments);
router.put('/appointments/:id', protect, updateAppointment);
router.delete('/appointments/:id', protect, deleteAppointment);

// Spare parts routes
router.get('/spare-parts', protect, getAllSpareParts);
router.put('/spare-parts/:id', protect, updateSparePart);
router.delete('/spare-parts/:id', protect, deleteSparePart);

module.exports = router; 