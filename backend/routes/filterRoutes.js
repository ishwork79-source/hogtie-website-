const express = require('express');
const router = express.Router();
const Filter = require('../models/Filter');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// Get all active filters for frontend (public)
router.get('/active', async (req, res) => {
  try {
    const filters = await Filter.find({ isActive: true }).sort({ displayOrder: 1 });
    
    // Get counts for each filter option
    for (let filter of filters) {
      for (let option of filter.options) {
        let query = {};
        
        switch(filter.type) {
          case 'brand':
            query.brand = option.value;
            break;
          case 'color':
            query.color = option.value;
            break;
          case 'material':
            query.material = option.value;
            break;
          case 'price':
            const [min, max] = option.value.split('-').map(Number);
            query.price = { $gte: min };
            if (max) query.price.$lte = max;
            break;
        }
        
        option.count = await Product.countDocuments(query);
      }
    }
    
    res.json({ success: true, data: filters });
  } catch (error) {
    console.error('Error fetching active filters:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all filters (admin only)
router.get('/', protect, admin, async (req, res) => {
  try {
    const filters = await Filter.find().sort({ displayOrder: 1 });
    res.json({ success: true, data: filters });
  } catch (error) {
    console.error('Error fetching filters:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single filter (admin only)
router.get('/:id', protect, admin, async (req, res) => {
  try {
    const filter = await Filter.findById(req.params.id);
    if (!filter) {
      return res.status(404).json({ success: false, error: 'Filter not found' });
    }
    res.json({ success: true, data: filter });
  } catch (error) {
    console.error('Error fetching filter:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create filter (admin only)
router.post('/', protect, admin, async (req, res) => {
  try {
    const filter = await Filter.create(req.body);
    res.status(201).json({ success: true, data: filter });
  } catch (error) {
    console.error('Error creating filter:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Sync filter with products (auto-detect options)
router.post('/sync', protect, admin, async (req, res) => {
  try {
    const { name, type, options } = req.body;
    
    // Check if filter exists
    let filter = await Filter.findOne({ type });
    
    if (filter) {
      // Update existing filter - merge options
      const existingOptions = filter.options.map(o => o.value);
      const newOptions = options.filter(o => !existingOptions.includes(o.value));
      filter.options = [...filter.options, ...newOptions];
      await filter.save();
    } else {
      // Create new filter
      filter = await Filter.create({
        name,
        type,
        options,
        isActive: true
      });
    }
    
    res.json({ success: true, data: filter });
  } catch (error) {
    console.error('Error syncing filter:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update filter (admin only)
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const filter = await Filter.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!filter) {
      return res.status(404).json({ success: false, error: 'Filter not found' });
    }
    res.json({ success: true, data: filter });
  } catch (error) {
    console.error('Error updating filter:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete filter (admin only)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const filter = await Filter.findByIdAndDelete(req.params.id);
    if (!filter) {
      return res.status(404).json({ success: false, error: 'Filter not found' });
    }
    res.json({ success: true, message: 'Filter deleted successfully' });
  } catch (error) {
    console.error('Error deleting filter:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;