const express = require('express');
const router = express.Router();
const {
  createOrder,
  trackOrder,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const {
  initiatePayment,
  verifyAndCreateOrder
} = require('../controllers/paymentController');

// Standard Order Endpoints
router.post('/create-order', createOrder);
router.get('/get-orders', getAllOrders);
router.get('/all-orders', getAllOrders);
router.get('/track/:orderId', trackOrder);
router.put('/update-order/:orderId', updateOrderStatus);
router.put('/update-status/:orderId', updateOrderStatus);

router.get('/user-orders/:email', async (req, res) => {
  try {
    const Order = require('../models/order');
    const orders = await Order.find({ 'shippingDetails.email': req.params.email }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Payment Gateway Flow Endpoints
router.post('/payment/initiate', initiatePayment);
router.post('/payment/verify-and-order', verifyAndCreateOrder);

module.exports = router;
