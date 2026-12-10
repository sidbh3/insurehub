const { isConnected } = require('../config/db');
const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const Provider = require('../models/InsuranceProvider');
const listProviders = asyncHandler(async (req, res) => {
  if (isConnected()) { const p = await Provider.find({ active: req.query.active !== 'false' }); return res.json({ success: true, data: p }); }
  res.json({ success: true, data: store.providers });
});
const getProvider = asyncHandler(async (req, res) => {
  const p = store.providers.find(x => x.id === req.params.id || x._id === req.params.id) || (isConnected() ? await Provider.findById(req.params.id) : null);
  if (!p) throw new ApiError(404, 'Provider not found');
  res.json({ success: true, data: p });
});
const createProvider = asyncHandler(async (req, res) => {
  if (isConnected()) { const p = await Provider.create(req.body); return res.status(201).json({ success: true, data: p }); }
  const p = { id: newId(), _id: '', ...req.body, active: req.body.active !== false, createdAt: new Date() }; p._id = p.id; store.providers.push(p);
  res.status(201).json({ success: true, data: p });
});
const updateProvider = asyncHandler(async (req, res) => {
  if (isConnected()) { const p = await Provider.findByIdAndUpdate(req.params.id, req.body, { new: true }); if (!p) throw new ApiError(404, 'Provider not found'); return res.json({ success: true, data: p }); }
  const p = store.providers.find(x => x.id === req.params.id); if (!p) throw new ApiError(404, 'Provider not found');
  Object.assign(p, req.body); res.json({ success: true, data: p });
});
const deleteProvider = asyncHandler(async (req, res) => {
  if (isConnected()) await Provider.findByIdAndDelete(req.params.id);
  const i = store.providers.findIndex(x => x.id === req.params.id); if (i >= 0) store.providers.splice(i, 1);
  res.json({ success: true, message: 'Provider deleted' });
});
module.exports = { listProviders, getProvider, createProvider, updateProvider, deleteProvider };
