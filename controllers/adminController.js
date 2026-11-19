const User = require('../models/user');
const Products = require('../models/Products');
const Order = require('../models/order');
const Coupon = require('../models/Coupon');

// Dashboard Overview Metrics
exports.getAdminOverview = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalProducts = await Products.countDocuments();
    const totalOrders = await Order.countDocuments();

    const allOrders = await Order.find();
    const totalRevenue = allOrders.reduce((acc, curr) => acc + (Number(curr.grandTotal) || 0), 0);

    const pendingOrders = await Order.countDocuments({ orderStatus: { $in: ['Placed', 'Processing'] } });
    const deliveredOrders = await Order.countDocuments({ orderStatus: 'Delivered' });
    const cancelledOrders = await Order.countDocuments({ orderStatus: 'Cancelled' });

    // Recent orders
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(10);
    const lowStockProducts = await Products.find({ stock: { $lte: 10 } });

    return res.status(200).json({
      success: true,
      metrics: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalUsers,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        lowStockCount: lowStockProducts.length
      },
      recentOrders,
      lowStockProducts
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Manage Users (View & Block/Unblock)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, users });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isBlocked = !user.isBlocked;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${user.isBlocked ? 'Blocked' : 'Unblocked'} successfully`,
      user
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

