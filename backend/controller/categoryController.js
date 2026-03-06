const Category = require('../models/Category');
const Product = require('../models/Product');

// @desc    Get all categories
// @route   GET /api/categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    
    // Get product count for each category
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const productCount = await Product.countDocuments({ category: category._id });
        return {
          ...category._doc,
          productCount
        };
      })
    );
    
    res.json({
      success: true,
      data: categoriesWithCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Get single category
// @route   GET /api/categories/:id
exports.getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }
    
    const productCount = await Product.countDocuments({ category: category._id });
    
    res.json({
      success: true,
      data: {
        ...category._doc,
        productCount
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Create category
// @route   POST /api/categories
exports.createCategory = async (req, res) => {
  try {
    const { name, subcategories } = req.body;
    
    const category = await Category.create({
      name,
      subcategories: subcategories || []
    });
    
    res.status(201).json({
      success: true,
      data: category
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'Category already exists'
      });
    }
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
exports.updateCategory = async (req, res) => {
  try {
    const { name, subcategories } = req.body;
    
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, subcategories },
      { new: true, runValidators: true }
    );
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }
    
    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Delete category (with product handling)
// @route   DELETE /api/categories/:id
exports.deleteCategory = async (req, res) => {
  try {
    const { moveToCategoryId } = req.body;
    
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }
    
    // Check if category has products
    const productCount = await Product.countDocuments({ category: category._id });
    
    if (productCount > 0 && !moveToCategoryId) {
      return res.status(400).json({
        success: false,
        error: 'Category has products',
        productCount,
        requiresMove: true
      });
    }
    
    if (moveToCategoryId) {
      // Move products to another category
      await Product.updateMany(
        { category: category._id },
        { category: moveToCategoryId }
      );
    }
    
    await category.deleteOne();
    
    res.json({
      success: true,
      message: 'Category deleted successfully',
      movedProducts: productCount > 0 ? productCount : 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Add subcategory
// @route   POST /api/categories/:id/subcategories
exports.addSubcategory = async (req, res) => {
  try {
    const { name } = req.body;
    
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }
    
    category.subcategories.push(name);
    await category.save();
    
    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// @desc    Remove subcategory
// @route   DELETE /api/categories/:id/subcategories/:subcategory
exports.removeSubcategory = async (req, res) => {
  try {
    const { id, subcategory } = req.params;
    
    const category = await Category.findById(id);
    
    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }
    
    category.subcategories = category.subcategories.filter(s => s !== decodeURIComponent(subcategory));
    await category.save();
    
    // Update products that had this subcategory
    await Product.updateMany(
      { category: id, subcategory: decodeURIComponent(subcategory) },
      { $unset: { subcategory: 1 } }
    );
    
    res.json({
      success: true,
      data: category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};