const express = require('express');
const router = express.Router();
const { 
  registerUser,
  loginUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
  changePassword,
  // changeAdminPassword, // Comment these out for now
  // updateAdminEmail,    // Comment these out for now
  getMe,
  updateProfile,
  logout,
  refreshToken
} = require('../controller/authController');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.post('/refresh-token', refreshToken);
router.post('/logout', logout);

// Protected routes
router.get('/me', protect, getMe);
router.put('/update-profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Admin specific routes - COMMENT THESE OUT FOR NOW
// router.put('/admin/change-password', protect, changeAdminPassword);
// router.put('/admin/update-email', protect, updateAdminEmail);

module.exports = router;