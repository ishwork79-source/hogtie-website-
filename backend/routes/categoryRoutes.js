const express = require('express');
const router = express.Router();
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
  addSubcategory,
  removeSubcategory
} = require('../controller/categoryController'); // Make sure this path is correct
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// Public routes
router.get('/', getCategories);
router.get('/:id', getCategory);

// Admin only routes
router.post('/', createCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);
router.post('/:id/subcategories', addSubcategory);
router.delete('/:id/subcategories/:subcategory', removeSubcategory);

module.exports = router;