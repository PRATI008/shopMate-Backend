const Order = require('../models/order');

// Create new order
exports.createOrder = async (req, res) => {
  try {
    const { shippingDetails, items, subtotal, shippingFee, grandTotal, paymentMethod, paymentStatus } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items cannot be empty' });
    }

    if (!shippingDetails || !shippingDetails.fullname || !shippingDetails.address || !shippingDetails.phone) {
      return res.status(400).json({ success: false, message: 'Incomplete shipping details' });
    }

    // Generate unique order ID e.g. SM-892341
    const orderId = 'SM-' + Math.floor(100000 + Math.random() * 900000);

    const newOrder = await Order.create({
      orderId,
      shippingDetails,
      items,
      subtotal,
      shippingFee,
      grandTotal,
      paymentMethod: paymentMethod || 'Online',
      paymentStatus: paymentStatus || (paymentMethod === 'COD' ? 'Pending' : 'Completed'),
      orderStatus: 'Placed'
    });

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: newOrder
    });
  } catch (error) {
    console.error('Create Order Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to place order',
      error: error.message
    });
  }
};

// Track / Get order by orderId
exports.trackOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ orderId: orderId.toUpperCase() });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found with this ID' });
    }

    return res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Track Order Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch order details',
      error: error.message
    });
  }
};

// Get all orders (for Admin or user history)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error('Get All Orders Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve orders' });
  }
};

// Update order status (Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { orderStatus } = req.body;

    const updatedOrder = await Order.findOneAndUpdate(
      { orderId: orderId.toUpperCase() },
      { orderStatus },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      order: updatedOrder
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

