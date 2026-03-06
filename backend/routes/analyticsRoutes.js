const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// Get analytics data
router.get('/', protect, admin, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get all orders in date range
    const orders = await Order.find({
      createdAt: { $gte: startDate, $lte: endDate }
    }).populate('items.product');

    // Calculate overview stats
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const totalOrders = orders.length;

    // Get today's stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = orders.filter(o => o.createdAt >= today);
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.totalAmount, 0);

    // Get total counts
    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments();

    // Calculate top selling products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const id = item.product?._id?.toString() || 'unknown';
        if (!productSales[id]) {
          productSales[id] = {
            productId: id,
            name: item.product?.name || 'Deleted Product',
            quantity: 0,
            revenue: 0
          };
        }
        productSales[id].quantity += item.quantity;
        productSales[id].revenue += item.price * item.quantity;
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Calculate monthly sales
    const monthlySales = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
      const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const monthOrders = orders.filter(o => 
        o.createdAt >= monthStart && o.createdAt <= monthEnd
      );
      
      const revenue = monthOrders.reduce((sum, order) => sum + order.totalAmount, 0);
      
      monthlySales.push({
        month: monthNames[date.getMonth()],
        revenue,
        orders: monthOrders.length
      });
    }

    res.json({
      success: true,
      data: {
        overview: {
          totalRevenue,
          totalOrders,
          totalProducts,
          totalUsers,
          todayRevenue,
          todayOrders: todayOrders.length
        },
        topProducts,
        monthlySales
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;