const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
exports.getProducts = async (req, res) => {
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
};

// @desc    Get single product
// @route   GET /api/products/:id
exports.getProduct = async (req, res) => {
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
};

// @desc    Create product
// @route   POST /api/products
exports.createProduct = async (req, res) => {
  try {
    console.log('📝 Creating product with body:', req.body);
    
    let productData = { ...req.body };
    
    // Parse filterValues if it's a string
    if (req.body.filterValues) {
      try {
        productData.filterValues = JSON.parse(req.body.filterValues);
        console.log('✅ Parsed filterValues:', productData.filterValues);
      } catch (e) {
        console.error('❌ Error parsing filterValues:', e);
        productData.filterValues = {};
      }
    }
    
    // Handle file upload if present
    if (req.file) {
      productData.imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    }
    
    const product = await Product.create(productData);
    console.log('✅ Product created:', product._id);
    
    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('❌ Error creating product:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res) => {
  try {
    console.log('📝 Updating product with body:', req.body);
    
    let updateData = { ...req.body };
    
    // Parse filterValues if it's a string
    if (req.body.filterValues) {
      try {
        updateData.filterValues = JSON.parse(req.body.filterValues);
        console.log('✅ Parsed filterValues:', updateData.filterValues);
      } catch (e) {
        console.error('❌ Error parsing filterValues:', e);
        updateData.filterValues = {};
      }
    }
    
    // Handle file upload if present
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
    console.log('✅ Updated filterValues:', product.filterValues);
    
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
};

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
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
};