const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware'); // Make sure this exists

console.log('✅ PRODUCT ROUTES LOADED!');

// GET all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST create product with image upload
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
  try {
    console.log('📝 Received product data:', req.body);
    console.log('📸 Received file:', req.file);
    
    let productData = { ...req.body };
    
    // Parse filterValues if it's a string
    if (req.body.filterValues) {
      try {
        productData.filterValues = JSON.parse(req.body.filterValues);
      } catch (e) {
        console.error('Error parsing filterValues:', e);
      }
    }
    
    // If file was uploaded, set imageUrl
    if (req.file) {
      productData.imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    }
    
    const product = await Product.create(productData);
    
    console.log('✅ Product SAVED to MongoDB:', product._id);
    
    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('❌ ERROR SAVING PRODUCT:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// PUT update product with image upload
router.put('/:id', protect, admin, upload.single('image'), async (req, res) => {
  try {
    console.log('📝 Updating product:', req.params.id);
    
    let updateData = { ...req.body };
    
    // Parse filterValues if it's a string
    if (req.body.filterValues) {
      try {
        updateData.filterValues = JSON.parse(req.body.filterValues);
      } catch (e) {
        console.error('Error parsing filterValues:', e);
      }
    }
    
    // If new file uploaded, update imageUrl
    if (req.file) {
      updateData.imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    }
    
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    console.log('✅ Product updated:', product._id);
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('❌ Error updating product:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// DELETE product
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }
    
    console.log('✅ Product deleted:', product._id);
    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('❌ Error deleting product:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;