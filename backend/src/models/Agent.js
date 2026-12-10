const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  specialization: { type: String, default: '' },
  leads: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lead' }],
}, { timestamps: true });
module.exports = mongoose.model('Agent', s);
