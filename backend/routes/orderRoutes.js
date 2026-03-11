const express = require('express');
const router = express.Router();
const { 
  createOrder, 
  getMyOrders, 
  getOrders, 
  updateOrderStatus 
} = require('../controller/orderController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const Order = require('../models/Order'); // 👈 ADD THIS IMPORT

// ========== PUBLIC/ PROTECTED USER ROUTES ==========
// Create new order
router.post('/', protect, createOrder);

// Get logged in user's orders
router.get('/myorders', protect, getMyOrders);

// ========== GET SINGLE ORDER BY ID ==========
// This must come BEFORE the admin get all orders route
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name price imageUrl')
      .populate('user', 'name email');
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    // Check if order belongs to user or user is admin
    if (order.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ========== ADMIN ONLY ROUTES ==========
// Get all orders (admin)
router.get('/', protect, admin, getOrders);

// Update order status (admin)
router.put('/:id', protect, admin, updateOrderStatus);

module.exports = router;