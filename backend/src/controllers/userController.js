const { isConnected } = require('../config/db');
const { store } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const User = require('../models/User');
const { publicUser } = require('./authController');
const getProfile = asyncHandler(async (req, res) => {
  const u = store.users.find(x => x.id === req.user.id) || (isConnected() ? await User.findById(req.user.id) : null);
  res.json({ success: true, user: publicUser(u) || req.user });
});
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, familyMembers } = req.body;
  if (isConnected()) { const u = await User.findByIdAndUpdate(req.user.id, { name, phone, address, familyMembers }, { new: true }); return res.json({ success: true, user: publicUser(u) }); }
  const u = store.users.find(x => x.id === req.user.id); if (!u) throw new ApiError(404, 'User not found');
  if (name !== undefined) u.name = name; if (phone !== undefined) u.phone = phone; if (address !== undefined) u.address = address; if (familyMembers !== undefined) u.familyMembers = familyMembers; u.updatedAt = new Date();
  res.json({ success: true, user: publicUser(u) });
});
const listUsers = asyncHandler(async (req, res) => {
  const q = (req.query.search || req.query.q || '').toLowerCase();
  if (isConnected()) {
    const filter = q ? { $or: [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }] } : {};
    const users = await User.find(filter).sort({ createdAt: -1 });
    const p = paginate(users.map(publicUser), req); return res.json({ success: true, ...p });
  }
  let users = store.users.map(publicUser);
  if (q) users = users.filter(u => (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q));
  const p = paginate(users, req); res.json({ success: true, ...p });
});
const getUser = asyncHandler(async (req, res) => {
  const u = store.users.find(x => x.id === req.params.id) || (isConnected() ? await User.findById(req.params.id) : null);
  if (!u) throw new ApiError(404, 'User not found');
  res.json({ success: true, user: publicUser(u) });
});
const deleteUser = asyncHandler(async (req, res) => {
  if (isConnected()) await User.findByIdAndDelete(req.params.id);
  const i = store.users.findIndex(x => x.id === req.params.id); if (i >= 0) store.users.splice(i, 1);
  res.json({ success: true, message: 'User deleted' });
});
module.exports = { getProfile, updateProfile, listUsers, getUser, deleteUser };
