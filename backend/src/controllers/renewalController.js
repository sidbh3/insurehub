const { store } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const listRenewals = asyncHandler(async (req, res) => {
  const days = Number(req.query.days || 30);
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() + days);
  const isPriv = req.user.role === 'admin' || req.user.role === 'agent';
  let ps = store.policies.filter(p => new Date(p.endDate) <= cutoff && p.status !== 'expired');
  if (!isPriv) ps = ps.filter(p => p.user === req.user.id);
  const p = paginate(ps, req); res.json({ success: true, ...p });
});
const renewPolicy = asyncHandler(async (req, res) => {
  const p = store.policies.find(x => x.id === req.params.id);
  if (!p) throw new ApiError(404, 'Policy not found');
  if (req.user.role === 'customer' && p.user !== req.user.id) throw new ApiError(403, 'Not your policy');
  const plan = store.plans.find(x => x.id === (p.plan?.toString?.() || p.plan));
  const years = plan?.durationYears || 1;
  const end = new Date(p.endDate); end.setFullYear(end.getFullYear() + years);
  p.endDate = end; p.status = 'renewed'; p.updatedAt = new Date();
  res.json({ success: true, data: p, message: 'Policy renewed (demo)' });
});
module.exports = { listRenewals, renewPolicy };
