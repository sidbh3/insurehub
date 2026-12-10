const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  policy: { type: mongoose.Schema.Types.ObjectId, ref: 'Policy' },
  amount: { type: Number, required: true, min: 0 },
  method: { type: String, default: 'razorpay' },
  status: { type: String, enum: ['created','paid','failed','refunded'], default: 'created' },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
}, { timestamps: true });
s.index({ user: 1 });
module.exports = mongoose.model('Payment', s);
