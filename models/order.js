const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false
    },
    orderId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true
    },
    shippingDetails: {
      fullname: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true }
    },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Products' },
        productTitle: { type: String, required: true },
        productPrice: { type: Number, required: true },
        quantity: { type: Number, required: true, default: 1 },
        image: { type: String },
        selectedVariant: { type: String, default: '' },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
      }
    ],
    subtotal: {
      type: Number,
      required: true
    },
    discountAmount: {
      type: Number,
      default: 0
    },
    couponCode: {
      type: String,
      default: ''
    },
    shippingFee: {
      type: Number,
      default: 0
    },
    taxAmount: {
      type: Number,
      default: 0
    },
    grandTotal: {
      type: Number,
      required: true
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'Online', 'Card', 'UPI', 'NetBanking'],
      default: 'Online'
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Completed', 'Failed', 'Refunded'],
      default: 'Pending'
    },
    paymentTransactionId: {
      type: String,
      default: ''
    },
    orderStatus: {
      type: String,
      enum: [
        'Placed',
        'Confirmed',
        'Processing',
        'Packed',
        'Shipped',
        'Out for Delivery',
        'Delivered',
        'Cancelled',
        'Return Requested',
        'Returned',
        'Refunded'
      ],
      default: 'Placed'
    },
    statusHistory: [
      {
        status: { type: String },
        comment: { type: String },
        timestamp: { type: Date, default: Date.now }
      }
    ],
    cancellationReason: { type: String, default: '' },
    returnReason: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
