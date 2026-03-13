const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const filterRoutes = require('./routes/filterRoutes');
const adminRoutes = require('./routes/adminRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const app = express();

// Add this TEMPORARY test route - place with your other routes
app.get('/test-email-reset', async (req, res) => {
  try {
    const { sendEmail } = require('./utils/emailService');
    await sendEmail({
      to: 'ishwapatel79@gmail.com', // Your email
      template: 'password-reset',
      data: {
        name: 'Test User',
        resetUrl: 'http://localhost:3000/reset-password/test123'
      }
    });
    res.json({ success: true, message: 'Test email sent!' });
  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'], // 👈 Add OPTIONS
  allowedHeaders: ['Content-Type', 'Authorization'] // 👈 Add allowed headers
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected Successfully'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/filters', filterRoutes);
app.use('/api/products', productRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin/analytics', analyticsRoutes);
app.use('/api/orders', orderRoutes);
// Simple test route
app.get('/', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Hog-Tie API is running!' 
  });
});

// Suppress console logs from MongoDB driver
mongoose.set('debug', false);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});