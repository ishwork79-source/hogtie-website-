const Filter = require('../models/Filter');
const Product = require('../models/Product');

// Get all active filters
exports.getFilters = async (req, res) => {
  try {
    const filters = await Filter.find({ isActive: true })
      .sort({ displayOrder: 1 });
    
    // Get count for each filter option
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
          case 'price_range':
            const [min, max] = option.value.split('-').map(Number);
            query.price = { $gte: min };
            if (max) query.price.$lte = max;
            break;
          case 'rating':
            query.rating = { $gte: Number(option.value) };
            break;
        }
        
        option.count = await Product.countDocuments(query);
      }
    }
    
    res.json({ success: true, data: filters });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Create new filter
exports.createFilter = async (req, res) => {
  try {
    const filter = await Filter.create(req.body);
    res.status(201).json({ success: true, data: filter });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Update filter
exports.updateFilter = async (req, res) => {
  try {
    const filter = await Filter.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: filter });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Delete filter
exports.deleteFilter = async (req, res) => {
  try {
    await Filter.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Filter deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// Get filter analytics
exports.getFilterAnalytics = async (req, res) => {
  try {
    const filters = await Filter.find();
    const analytics = [];
    
    for (let filter of filters) {
      const filterData = {
        name: filter.name,
        type: filter.type,
        options: []
      };
      
      for (let option of filter.options) {
        let productCount = 0;
        switch(filter.type) {
          case 'brand':
            productCount = await Product.countDocuments({ brand: option.value });
            break;
          case 'color':
            productCount = await Product.countDocuments({ color: option.value });
            break;
          case 'material':
            productCount = await Product.countDocuments({ material: option.value });
            break;
        }
        filterData.options.push({
          name: option.name,
          value: option.value,
          productCount
        });
      }
      
      analytics.push(filterData);
    }
    
    res.json({ success: true, data: analytics });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};