const mongoose = require('mongoose');
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, default: '' },
  type: { type: String, default: 'info' },
  read: { type: Boolean, default: false },
}, { timestamps: true });
s.index({ user: 1, read: 1 });
module.exports = mongoose.model('Notification', s);
