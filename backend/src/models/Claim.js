const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  policy: { type: mongoose.Schema.Types.ObjectId, ref: 'Policy', required: true },
  claimNumber: { type: String, required: true, unique: true },
  amount: { type: Number, required: true, min: 0 },
  description: { type: String, required: true },
  status: { type: String, enum: ['Submitted','Under Review','Documents Required','Approved','Rejected','Settled'], default: 'Submitted' },
  documents: [{ type: String }],
}, { timestamps: true });
s.index({ user: 1 }); module.exports = mongoose.model('Claim', s);
