const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const { protect } = require('../middleware/authMiddleware');

// Get user's cart
router.get('/', protect, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product');
    
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
      await cart.save();
    }
    
    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    console.error('❌ Error fetching cart:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Add item to cart
router.post('/add', protect, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    
    let cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }
    
    // Check if product already in cart
    const existingItem = cart.items.find(
      item => item.product.toString() === productId
    );
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }
    
    await cart.save();
    
    // Populate product details
    await cart.populate('items.product');
    
    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    console.error('❌ Error adding to cart:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update cart item quantity
router.put('/update/:productId', protect, async (req, res) => {
  try {
    const { quantity } = req.body;
    const { productId } = req.params;
    
    const cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: 'Cart not found'
      });
    }
    
    const item = cart.items.find(
      item => item.product.toString() === productId
    );
    
    if (!item) {
      return res.status(404).json({
        success: false,
        error: 'Item not found in cart'
      });
    }
    
    if (quantity <= 0) {
      // Remove item
      cart.items = cart.items.filter(
        item => item.product.toString() !== productId
      );
    } else {
      item.quantity = quantity;
    }
    
    await cart.save();
    
    // Populate product details
    await cart.populate('items.product');
    
    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    console.error('❌ Error updating cart:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Remove item from cart
router.delete('/remove/:productId', protect, async (req, res) => {
  try {
    const { productId } = req.params;
    
    const cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: 'Cart not found'
      });
    }
    
    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );
    
    await cart.save();
    
    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    console.error('❌ Error removing from cart:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Clear cart
router.delete('/clear', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      return res.status(404).json({
        success: false,
        error: 'Cart not found'
      });
    }
    
    cart.items = [];
    await cart.save();
    
    res.json({
      success: true,
      message: 'Cart cleared'
    });
  } catch (error) {
    console.error('❌ Error clearing cart:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Merge guest cart with user cart (after login)
router.post('/merge', protect, async (req, res) => {
  try {
    const { guestItems } = req.body;
    
    if (!guestItems || !Array.isArray(guestItems)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid guest items'
      });
    }
    
    let cart = await Cart.findOne({ user: req.user._id });
    
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }
    
    // Merge guest items with existing cart
    for (const guestItem of guestItems) {
      const existingItem = cart.items.find(
        item => item.product.toString() === guestItem.productId
      );
      
      if (existingItem) {
        existingItem.quantity += guestItem.quantity;
      } else {
        cart.items.push({ 
          product: guestItem.productId, 
          quantity: guestItem.quantity 
        });
      }
    }
    
    await cart.save();
    
    // Populate product details
    await cart.populate('items.product');
    
    res.json({
      success: true,
      data: cart
    });
  } catch (error) {
    console.error('❌ Error merging cart:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;