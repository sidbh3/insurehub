const { isConnected } = require('../config/db');
const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const Quotation = require('../models/Quotation');
function ownFilter(req) { return (req.user.role === 'admin' || req.user.role === 'agent') ? null : req.user.id; }
function estimate(category, formData = {}) {
  const base = { health: 10000, 'family-health': 18000, car: 9000, bike: 2200, life: 8000, travel: 2000, business: 25000 };
  let v = base[category] || 8000;
  if (formData.age && formData.age > 50) v *= 1.3;
  if (formData.members) v *= Math.min(formData.members, 6);
  return Math.round(v);
}
const createQuotation = asyncHandler(async (req, res) => {
  const { category, formData } = req.body;
  if (!category) throw new ApiError(400, 'category is required');
  const estimatedPremium = req.body.estimatedPremium || estimate(category, formData);
  if (isConnected()) { const q = await Quotation.create({ user: req.user?.id, category, formData, estimatedPremium }); return res.status(201).json({ success: true, data: q }); }
  const q = { id: newId(), user: req.user?.id || null, category, formData: formData || {}, estimatedPremium, status: 'pending', assignedAgent: null, createdAt: new Date(), updatedAt: new Date() }; q._id = q.id; store.quotations.push(q);
  res.status(201).json({ success: true, data: q });
});
const listQuotations = asyncHandler(async (req, res) => {
  const owner = ownFilter(req);
  if (isConnected()) { const f = owner ? { user: owner } : {}; const qs = await Quotation.find(f).sort({ createdAt: -1 }); const p = paginate(qs, req); return res.json({ success: true, ...p }); }
  let qs = [...store.quotations]; if (owner) qs = qs.filter(q => q.user === owner);
  const p = paginate(qs.reverse(), req); res.json({ success: true, ...p });
});
const getQuotation = asyncHandler(async (req, res) => {
  const q = store.quotations.find(x => x.id === req.params.id) || (isConnected() ? await Quotation.findById(req.params.id) : null);
  if (!q) throw new ApiError(404, 'Quotation not found');
  const owner = (q.user || '').toString();
  if (req.user.role === 'customer' && owner !== req.user.id) throw new ApiError(403, 'Not your quotation');
  res.json({ success: true, data: q });
});
const assignAgent = asyncHandler(async (req, res) => {
  const { agentId } = req.body;
  if (isConnected()) { const q = await Quotation.findByIdAndUpdate(req.params.id, { assignedAgent: agentId }, { new: true }); if (!q) throw new ApiError(404, 'Quotation not found'); return res.json({ success: true, data: q }); }
  const q = store.quotations.find(x => x.id === req.params.id); if (!q) throw new ApiError(404, 'Quotation not found');
  q.assignedAgent = agentId; res.json({ success: true, data: q });
});
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (isConnected()) { const q = await Quotation.findByIdAndUpdate(req.params.id, { status }, { new: true }); if (!q) throw new ApiError(404, 'Quotation not found'); return res.json({ success: true, data: q }); }
  const q = store.quotations.find(x => x.id === req.params.id); if (!q) throw new ApiError(404, 'Quotation not found');
  q.status = status; res.json({ success: true, data: q });
});
module.exports = { createQuotation, listQuotations, getQuotation, assignAgent, updateStatus };
