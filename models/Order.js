const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: [
      'pending', 
      'processing', 
      'completed', 
      'failed', 
      'cancelled', 
      'refunded', 
      'partially_refunded'
    ],
    default: 'pending',
  },
  deliveryStatus: {
    type: String,
    enum: [
      'not_dispatched',
      'dispatched',
      'in_transit',
      'out_for_delivery',
      'delivered',
      'delivery_failed',
      'returned'
    ],
    default: 'not_dispatched',
  },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
