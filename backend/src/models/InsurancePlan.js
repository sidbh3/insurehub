const mongoose = require('mongoose');
const s = new mongoose.Schema({
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'InsuranceProvider', required: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['health','car','bike','life','travel','family-health','business'], required: true },
  premium: { type: Number, required: true, min: 0 },
  coverage: { type: Number, required: true, min: 0 },
  durationYears: { type: Number, default: 1, min: 1 },
  benefits: [{ type: String }],
  exclusions: [{ type: String }],
  addOns: [{ type: String }],
  hospitalNetwork: { type: String, default: null },
  cashless: { type: Boolean, default: false },
  claimSettlementRatio: { type: Number, min: 0, max: 100 },
  rating: { type: Number, min: 0, max: 5 },
  popular: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
}, { timestamps: true });
s.index({ category: 1, premium: 1 }); s.index({ name: 'text', provider: 1 });
module.exports = mongoose.model('InsurancePlan', s);
