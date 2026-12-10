const mongoose = require('mongoose');
const s = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  category: { type: String, enum: ['health','car','bike','life','travel','family-health','business'] },
  source: { type: String, default: 'website' },
  status: { type: String, enum: ['New','Contacted','Interested','Converted','Not Interested'], default: 'New' },
  assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent' },
}, { timestamps: true });
s.index({ email: 1 });
module.exports = mongoose.model('Lead', s);
