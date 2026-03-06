const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const filterRoutes = require('./routes/filterRoutes');
const adminRoutes = require('./routes/adminRoutes'); // 👈 ADD THIS LINE
dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use('/api/cart', cartRoutes);
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));
app.use('/api/admin/analytics', analyticsRoutes);
app.use('/api/filters', filterRoutes);
app.use('/api/admin', adminRoutes); // 👈 ADD THIS LINE - mounts all admin routes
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

// Use the real product routes
const productRoutes = require('./routes/productRoutes');
app.use('/api/products', productRoutes);

// Simple test route
app.get('/', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Hog-Tie API is running!' 
  });
});

// Suppress console logs from MongoDB driver (optional)
mongoose.set('debug', false); // Add this to disable mongoose debug logs

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});