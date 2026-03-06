const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Whitelist of allowed admin emails
const ADMIN_EMAILS = [
  'ishwawork79@gmail.com',
  'admin@hogtie.com',
  'owner@hogtie.com'
];

// Generate JWT Token
const generateToken = (id, email, role) => {
  return jwt.sign(
    { id, email, role }, 
    process.env.JWT_SECRET, 
    { expiresIn: '7d' }
  );
};

// Google Authentication
exports.googleAuth = async (req, res) => {
  try {
    const { token } = req.body;
    
    // Verify Google token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    
    const payload = ticket.getPayload();
    const { email, name, picture, sub: googleId } = payload;
    
    console.log('Google user:', { email, name, picture });
    
    // Check if email is whitelisted for admin access
    if (!ADMIN_EMAILS.includes(email)) {
      return res.status(403).json({
        success: false,
        error: 'This email is not authorized for admin access'
      });
    }
    
    // Find or create user
    let user = await User.findOne({ email });
    
    if (!user) {
      // Create new user
      user = await User.create({
        name,
        email,
        password: googleId, // This will be hashed by the pre-save hook
        role: 'admin',
        googleId,
        picture
      });
    } else {
      // Update existing user
      user.googleId = googleId;
      user.picture = picture;
      await user.save();
    }
    
    // Generate JWT
    const jwtToken = generateToken(user._id, user.email, user.role);
    
    res.json({
      success: true,
      token: jwtToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        picture: user.picture,
        role: user.role
      }
    });
    
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

// Verify token and get user
exports.verifyToken = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Logout
exports.logout = (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
};