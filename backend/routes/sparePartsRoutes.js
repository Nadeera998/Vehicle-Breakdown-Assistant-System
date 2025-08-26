const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getMyProducts,
  addProduct,
  deleteProduct,
  getShopStats,
  getAllProducts,
  updateProduct,
  createOrder,
  getOrders,
  updateOrderStatus,
  deleteOrder
} = require('../controllers/sparePartsController');
const multer = require('multer');
const path = require('path');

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

router.get('/my-products', protect, getMyProducts);
router.post('/products', protect, upload.single('photo'), addProduct);
router.delete('/products/:id', protect, deleteProduct);
router.get('/stats', protect, getShopStats);
router.get('/all-products', getAllProducts);
router.put('/products/:id', protect, updateProduct);
router.post('/orders', protect, createOrder);
router.get('/orders', protect, getOrders);
router.put('/orders/:id/status', protect, updateOrderStatus);
router.delete('/orders/:id', protect, deleteOrder);

module.exports = router; 