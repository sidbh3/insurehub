const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: 'InsurancePlan', required: true },
  policyNumber: { type: String, required: true, unique: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  premium: { type: Number, required: true },
  coverage: { type: Number, required: true },
  status: { type: String, enum: ['active','expiring','expired','renewed'], default: 'active' },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
}, { timestamps: true });
s.index({ user: 1 }); module.exports = mongoose.model('Policy', s);
