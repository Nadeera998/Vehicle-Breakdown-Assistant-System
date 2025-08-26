const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  createServiceCenter,
  getAllServiceCenters,
  getServiceCenterById,
  updateServiceCenter,
  deleteServiceCenter,
  addReview
} = require('../controllers/serviceCenterController');
const { protect } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Public routes
router.get('/', getAllServiceCenters);
router.get('/:id', getServiceCenterById);

// Protected routes (require authentication)
router.post('/', protect, upload.single('picture'), createServiceCenter);
router.put('/:id', protect, updateServiceCenter);
router.delete('/:id', protect, deleteServiceCenter);
router.post('/:id/reviews', protect, addReview);

module.exports = router;
