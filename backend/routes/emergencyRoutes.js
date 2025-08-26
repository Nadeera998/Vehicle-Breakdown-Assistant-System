const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createRequest,
  getMyRequests,
  updateRequest,
  deleteRequest,
  deleteRequestByServiceCenter,
  getAllRequests,
  updateRequestStatus
} = require('../controllers/emergencyController');

router.post('/requests', protect, createRequest);
router.get('/my-requests', protect, getMyRequests);
router.put('/requests/:id', protect, updateRequest);
router.delete('/requests/:id', protect, deleteRequest);
router.delete('/requests/:id/service-center', protect, deleteRequestByServiceCenter);
router.get('/all-requests', protect, getAllRequests);
router.put('/requests/:id/status', protect, updateRequestStatus);

module.exports = router; 