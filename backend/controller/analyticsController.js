const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// Get dashboard analytics
exports.getAnalytics = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalUsers = await User.countDocuments();
    
    // Calculate total revenue
    const orders = await Order.find();
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    
    // Get today's sales
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Order.find({ createdAt: { $gte: today } });
    const todayRevenue = todayOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    
    // Get top selling products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const id = item.product.toString();
        if (!productSales[id]) {
          productSales[id] = {
            productId: id,
            quantity: 0,
            revenue: 0
          };
        }
        productSales[id].quantity += item.quantity;
        productSales[id].revenue += item.price * item.quantity;
      });
    });
    
    const topProducts = await Promise.all(
      Object.values(productSales)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 10)
        .map(async (item) => {
          const product = await Product.findById(item.productId);
          return {
            ...item,
            name: product?.name || 'Deleted Product',
            price: product?.price || 0
          };
        })
    );
    
    // Get monthly sales
    const monthlySales = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const monthOrders = await Order.find({
        createdAt: { $gte: startOfMonth, $lte: endOfMonth }
      });
      
      const revenue = monthOrders.reduce((sum, order) => sum + order.totalAmount, 0);
      monthlySales.push({
        month: startOfMonth.toLocaleString('default', { month: 'short' }),
        revenue,
        orders: monthOrders.length
      });
    }
    
    res.json({
      success: true,
      data: {
        overview: {
          totalOrders,
          totalProducts,
          totalUsers,
          totalRevenue,
          todayRevenue,
          todayOrders: todayOrders.length
        },
        topProducts,
        monthlySales
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};