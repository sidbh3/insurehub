const mongoose = require('mongoose');
const s = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  logo: { type: String, default: '' },
  description: { type: String, default: '' },
  claimSettlementRatio: { type: Number, min: 0, max: 100 },
  rating: { type: Number, min: 0, max: 5 },
  active: { type: Boolean, default: true },
}, { timestamps: true });
s.index({ name: 1 });
module.exports = mongoose.model('InsuranceProvider', s);
