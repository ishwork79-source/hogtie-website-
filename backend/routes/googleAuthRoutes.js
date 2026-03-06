const express = require('express');
const router = express.Router();
const { googleAuth, verifyToken, logout } = require('../controllers/googleAuthController');
const { protect } = require('../middleware/authMiddleware');

// Google authentication
router.post('/google', googleAuth);

// Verify token
router.get('/verify', protect, verifyToken);

// Logout
router.post('/logout', protect, logout);

module.exports = router;