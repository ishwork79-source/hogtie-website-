const express = require('express');
const router = express.Router();
const { 
  createOrder, 
  getMyOrders, 
  getOrders, 
  updateOrderStatus 
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// Protected user routes
router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);

// Admin only routes
router.get('/', protect, admin, getOrders);
router.put('/:id', protect, admin, updateOrderStatus);

module.exports = router;