const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  category: { type: String, enum: ['health','car','bike','life','travel','family-health','business'], required: true },
  formData: { type: mongoose.Schema.Types.Mixed, default: {} },
  estimatedPremium: { type: Number },
  status: { type: String, enum: ['pending','quoted','accepted','rejected'], default: 'pending' },
  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
}, { timestamps: true });
s.index({ user: 1 });
module.exports = mongoose.model('Quotation', s);
