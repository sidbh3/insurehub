const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const listNotifications = asyncHandler(async (req, res) => {
  let ns = store.notifications.filter(n => (n.user || '').toString() === req.user.id);
  if (req.user.role === 'admin' && req.query.all === 'true') ns = [...store.notifications];
  const p = paginate(ns.reverse(), req); res.json({ success: true, ...p });
});
const createNotification = asyncHandler(async (req, res) => {
  const { userId, title, message, type } = req.body;
  if (!title) throw new ApiError(400, 'title is required');
  const n = { id: newId(), user: userId || req.user.id, title, message: message || '', type: type || 'info', read: false, createdAt: new Date() }; n._id = n.id; store.notifications.push(n);
  res.status(201).json({ success: true, data: n });
});
const markRead = asyncHandler(async (req, res) => {
  const n = store.notifications.find(x => x.id === req.params.id); if (!n) throw new ApiError(404, 'Notification not found');
  n.read = true; res.json({ success: true, data: n });
});
const markAllRead = asyncHandler(async (req, res) => {
  store.notifications.forEach(n => { if ((n.user || '').toString() === req.user.id) n.read = true; });
  res.json({ success: true, message: 'All notifications marked read' });
});
module.exports = { listNotifications, createNotification, markRead, markAllRead };
