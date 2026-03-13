const User = require('../models/User');
const PasswordReset = require('../models/PasswordReset');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendEmail } = require('../utils/emailService');

// Generate JWT Token
const generateToken = (id, role, rememberMe = false) => {
  const expiresIn = rememberMe ? '30d' : '1d';
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn });
};

// Generate refresh token
const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '30d' });
};

// @desc    Register user
// @route   POST /api/auth/register
exports.registerUser = async (req, res) => {
  console.log('🔵 [1] Register function started');
  console.log('🔵 [2] Request body:', req.body);
  
  try {
    const { name, email, password } = req.body;
    console.log('🔵 [3] Extracted data:', { name, email });

    // Check if user exists
    console.log('🔵 [4] Checking if user exists...');
    const userExists = await User.findOne({ email });
    if (userExists) {
      console.log('🔴 [5] User already exists');
      return res.status(400).json({ 
        success: false, 
        error: 'User already exists' 
      });
    }
    console.log('✅ [5] User does not exist');

    // Generate verification token (optional)
    console.log('🔵 [6] Generating verification token...');
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    console.log('✅ [6] Token generated');

    // Create user
    console.log('🔵 [7] Creating user in database...');
    const user = await User.create({
      name,
      email,
      password,
      verificationToken,
      verificationTokenExpire
    });
    console.log('✅ [7] User created with ID:', user._id);

    // SKIP EMAIL SENDING FOR NOW - JUST LOG IT
    console.log('🔵 [8] 📧 Would send verification email to:', user.email);
    console.log('🔵 [8] 🔗 Verification URL:', `${process.env.CLIENT_URL}/verify-email/${verificationToken}`);
    // Email sending is disabled for now to prevent errors

    // Generate tokens
    console.log('🔵 [9] Generating JWT tokens...');
    const token = generateToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);
    console.log('✅ [9] Tokens generated');

    // Store refresh token in HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    console.log('✅ [10] Sending success response');
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified
      }
    });
  } catch (error) {
    console.error('❌ ERROR CAUGHT:', error);
    console.error('❌ Error name:', error.name);
    console.error('❌ Error message:', error.message);
    console.error('❌ Error stack:', error.stack);
    
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.loginUser = async (req, res) => {
  console.log('🔵 LOGIN FUNCTION CALLED');
  try {
    const { email, password, rememberMe } = req.body;
    console.log('🔵 Login attempt for:', email);

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    
    // Check if user exists
    if (!user) {
      console.log('🔴 User not found');
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }
    console.log('✅ User found:', user._id);

    // Check if account is locked
    if (user.isLocked && user.isLocked()) {
      const lockTime = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        error: `Account locked. Try again in ${lockTime} minutes`
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      console.log('🔴 Password incorrect');
      // Increment login attempts
      if (user.incLoginAttempts) {
        await user.incLoginAttempts();
      }
      
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }
    console.log('✅ Password correct');

    // Reset login attempts on successful login
    if (user.loginAttempts !== undefined) {
      user.loginAttempts = 0;
      user.lockUntil = undefined;
    }
    
    // Update last login
    user.lastLogin = Date.now();
    if (user.loginHistory) {
      user.loginHistory.push({
        timestamp: Date.now(),
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent']
      });
      
      // Limit login history to last 10
      if (user.loginHistory.length > 10) {
        user.loginHistory = user.loginHistory.slice(-10);
      }
    }
    
    await user.save();
    console.log('✅ User login history updated');

    // Generate tokens
    const token = generateToken(user._id, user.role, rememberMe);
    const refreshToken = generateRefreshToken(user._id);

    // Store refresh token in HTTP-only cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000
    });

    console.log('✅ Login successful for:', email);
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Verify email
// @route   GET /api/auth/verify-email/:token
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired verification token'
      });
    }

    user.emailVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpire = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    await PasswordReset.create({
      user: user._id,
      token: resetToken,
      expiresAt: Date.now() + 60 * 60 * 1000 // 1 hour
    });

    // ✅ SEND REAL PASSWORD RESET EMAIL
    try {
      await sendEmail({
        to: user.email,
        template: 'password-reset',
        data: {
          name: user.name,
          resetUrl: `${process.env.CLIENT_URL}/reset-password/${resetToken}`
        }
      });
      console.log('✅ Password reset email sent to:', user.email);
    } catch (emailError) {
      console.error('❌ Failed to send password reset email:', emailError);
      console.log('🔗 Backup reset link:', `${process.env.CLIENT_URL}/reset-password/${resetToken}`);
    }

    res.json({
      success: true,
      message: 'Password reset email sent'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};
// @desc    Reset password
// @route   POST /api/auth/reset-password/:token
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const resetRequest = await PasswordReset.findOne({
      token,
      used: false,
      expiresAt: { $gt: Date.now() }
    });

    if (!resetRequest) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset token'
      });
    }

    const user = await User.findById(resetRequest.user);
    user.password = password;
    await user.save();

    resetRequest.used = true;
    await resetRequest.save();

    console.log('✅ Password reset for user:', user.email);

    res.json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Change password (logged in)
// @route   PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    await user.save();

    console.log('✅ Password changed for user:', user.email);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};



// @desc    Get current user
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -loginHistory');
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Update profile
// @route   PUT /api/auth/update-profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    // Check if email is taken
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: req.user.id } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'Email already in use'
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    ).select('-password -loginHistory');

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
exports.logout = (req, res) => {
  res.cookie('refreshToken', 'none', {
    httpOnly: true,
    expires: new Date(Date.now() + 10 * 1000)
  });

  res.json({
    success: true,
    message: 'Logged out successfully'
  });
};

// @desc    Refresh token
// @route   POST /api/auth/refresh-token
exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: 'No refresh token'
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found'
      });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      token
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Invalid refresh token'
    });
  }
};