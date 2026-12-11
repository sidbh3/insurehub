const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config');
const { isConnected } = require('../config/db');
const { store, newId } = require('../store/memoryStore');
const { signAccess, signRefresh, hashToken } = require('../utils/jwt');
const { sendEmail } = require('../utils/email');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const User = require('../models/User');
function publicUser(u){ if(!u) return null; const o = u.toObject ? u.toObject() : { ...u }; delete o.password; o.id = o.id || o._id?.toString(); return o; }
function tokensFor(user){
  const accessToken = signAccess(user); const refreshToken = signRefresh(user);
  store.refreshTokens.set(hashToken(refreshToken), (user.id || user._id).toString());
  return { accessToken, refreshToken };
}
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, address, familyMembers } = req.body;
  if (!name || !email || !password) throw new ApiError(400, 'name, email and password are required');
  if (isConnected()) {
    if (await User.findOne({ email })) throw new ApiError(400, 'Email already registered');
    const user = await User.create({ name, email, password, phone, role: role === 'admin' ? 'customer' : (role || 'customer'), address, familyMembers });
    const t = tokensFor(user); return res.status(201).json({ success: true, user: publicUser(user), ...t });
  }
  if (store.users.find(u => u.email === email)) throw new ApiError(400, 'Email already registered');
  const user = { id: newId(), name, email, password: bcrypt.hashSync(password, 10), phone: phone || '', role: role === 'admin' ? 'customer' : (role || 'customer'), address: address || '', familyMembers: familyMembers || [], createdAt: new Date(), updatedAt: new Date() };
  user._id = user.id; store.users.push(user);
  const t = tokensFor(user); res.status(201).json({ success: true, user: publicUser(user), ...t });
});
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'email and password are required');
  // In DB mode the Mongo user takes precedence: its _id is a real ObjectId,
  // so tokens issued here work with Policy/Claim/Quotation (which cast
  // `user` to ObjectId). The in-memory demo user has a UUID id and its token
  // would fail those casts.
  if (isConnected()) {
    const user = await User.findOne({ email }).select('+password');
    if (user && (await user.comparePassword(password))) { const t = tokensFor(user); return res.json({ success: true, user: publicUser(user), ...t }); }
    if (user) throw new ApiError(401, 'Invalid credentials');
  }
  // Demo accounts work even with no DB (and take precedence in sample mode)
  const mem = store.users.find(u => u.email === email);
  if (mem && bcrypt.compareSync(password, mem.password)) { const t = tokensFor(mem); return res.json({ success: true, user: publicUser(mem), ...t }); }
  throw new ApiError(401, 'Invalid credentials');
});
const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.body.refreshToken;
  if (!refreshToken) throw new ApiError(400, 'refreshToken required');
  let decoded; try { decoded = jwt.verify(refreshToken, config.jwtRefreshSecret); } catch { throw new ApiError(401, 'Invalid refresh token'); }
  if (!store.refreshTokens.has(hashToken(refreshToken))) throw new ApiError(401, 'Refresh token revoked');
  let user = store.users.find(u => u.id === decoded.id);
  // A refresh token issued to a legacy UUID id must be re-issued against the
  // Mongo user, or every later write would fail the ObjectId cast.
  if (user && isConnected()) {
    const dbUser = await User.findOne({ email: user.email });
    if (dbUser) user = dbUser;
  }
  if (!user && isConnected()) user = await User.findById(decoded.id).catch(() => null);
  if (!user) throw new ApiError(401, 'User not found');
  store.refreshTokens.delete(hashToken(refreshToken));
  const t = tokensFor(user); res.json({ success: true, ...t, user: publicUser(user) });
});
const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body || {};
  if (refreshToken) store.refreshTokens.delete(hashToken(refreshToken));
  res.json({ success: true, message: 'Logged out' });
});
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = store.users.find(u => u.email === email) || (isConnected() ? await User.findOne({ email }) : null);
  // Always respond the same way to avoid user enumeration
  if (user) {
    const token = crypto.randomBytes(20).toString('hex');
    store.resetTokens.set(token, { userId: (user.id || user._id).toString(), expires: Date.now() + 3600e3 });
    await sendEmail({ to: email, subject: 'InsureHub password reset', text: `Reset token (demo): ${token}` });
    console.log('[auth] password reset token for', email, token);
    return res.json({ success: true, message: 'If that email exists, a reset link was sent (demo: token logged to console).', resetToken: token });
  }
  res.json({ success: true, message: 'If that email exists, a reset link was sent.' });
});
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const rec = store.resetTokens.get(token);
  if (!rec || rec.expires < Date.now()) throw new ApiError(400, 'Invalid or expired reset token');
  const hashed = bcrypt.hashSync(password, 10);
  const mem = store.users.find(u => u.id === rec.userId);
  if (mem) mem.password = hashed;
  if (isConnected()) await User.findByIdAndUpdate(rec.userId, { password: hashed });
  store.resetTokens.delete(token);
  res.json({ success: true, message: 'Password reset successful' });
});
const me = asyncHandler(async (req, res) => {
  const user = store.users.find(u => u.id === req.user.id) || (isConnected() ? await User.findById(req.user.id) : null);
  res.json({ success: true, user: publicUser(user) || req.user });
});
module.exports = { register, login, refresh, logout, forgotPassword, resetPassword, me, publicUser };
