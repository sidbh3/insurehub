const { isConnected } = require('../config/db');
const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate, applySort } = require('../utils/pagination');
const Plan = require('../models/InsurancePlan');
function shapePlan(p) {
  const o = p.toObject ? p.toObject() : { ...p };
  o.id = o.id || o._id?.toString();
  if (o.provider && typeof o.provider === 'object') { o.providerName = o.provider.name; o.provider = o.provider.name; }
  else if (o.providerName) { o.provider = o.providerName; }
  return o;
}
function filterPlans(plans, q) {
  let out = [...plans];
  if (q.category) out = out.filter(p => p.category === q.category);
  if (q.provider) out = out.filter(p => (p.providerName || p.provider || '').toLowerCase().includes(q.provider.toLowerCase()));
  if (q.minPremium) out = out.filter(p => p.premium >= Number(q.minPremium));
  if (q.maxPremium) out = out.filter(p => p.premium <= Number(q.maxPremium));
  if (q.minCoverage) out = out.filter(p => p.coverage >= Number(q.minCoverage));
  if (q.maxCoverage) out = out.filter(p => p.coverage <= Number(q.maxCoverage));
  if (q.search) { const s = q.search.toLowerCase(); out = out.filter(p => (p.name || '').toLowerCase().includes(s) || (p.providerName || p.provider || '').toLowerCase().includes(s) || (p.category || '').includes(s)); }
  if (q.popular === 'true') out = out.filter(p => p.popular);
  return out;
}
const listPlans = asyncHandler(async (req, res) => {
  if (isConnected()) {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.minPremium) filter.premium = { ...filter.premium, $gte: Number(req.query.minPremium) };
    if (req.query.maxPremium) filter.premium = { ...filter.premium, $lte: Number(req.query.maxPremium) };
    if (req.query.minCoverage) filter.coverage = { ...filter.coverage, $gte: Number(req.query.minCoverage) };
    if (req.query.search) filter.name = new RegExp(req.query.search, 'i');
    let plans = await Plan.find(filter).populate('provider');
    plans = plans.map(shapePlan);
    plans = applySort(plans, req, ['premium', 'coverage', 'rating', 'name']);
    const p = paginate(plans, req); return res.json({ success: true, ...p });
  }
  let plans = filterPlans(store.plans.map(shapePlan), req.query);
  plans = applySort(plans, req, ['premium', 'coverage', 'rating', 'name']);
  const p = paginate(plans, req); res.json({ success: true, ...p });
});
const getPlan = asyncHandler(async (req, res) => {
  let plan = store.plans.find(p => p.id === req.params.id || p._id === req.params.id);
  if (plan) return res.json({ success: true, data: shapePlan(plan) });
  if (isConnected()) { const p = await Plan.findById(req.params.id).populate('provider'); if (p) return res.json({ success: true, data: shapePlan(p) }); }
  throw new ApiError(404, 'Plan not found');
});
const createPlan = asyncHandler(async (req, res) => {
  if (isConnected()) { const p = await Plan.create(req.body); return res.status(201).json({ success: true, data: shapePlan(p) }); }
  const p = { id: newId(), ...req.body, providerName: req.body.provider, active: true, createdAt: new Date() }; p._id = p.id; store.plans.push(p);
  res.status(201).json({ success: true, data: shapePlan(p) });
});
const updatePlan = asyncHandler(async (req, res) => {
  if (isConnected()) { const p = await Plan.findByIdAndUpdate(req.params.id, req.body, { new: true }); if (!p) throw new ApiError(404, 'Plan not found'); return res.json({ success: true, data: shapePlan(p) }); }
  const p = store.plans.find(x => x.id === req.params.id); if (!p) throw new ApiError(404, 'Plan not found');
  Object.assign(p, req.body); if (req.body.provider) p.providerName = req.body.provider; res.json({ success: true, data: shapePlan(p) });
});
const deletePlan = asyncHandler(async (req, res) => {
  if (isConnected()) await Plan.findByIdAndDelete(req.params.id);
  const i = store.plans.findIndex(x => x.id === req.params.id); if (i >= 0) store.plans.splice(i, 1);
  res.json({ success: true, message: 'Plan deleted' });
});
module.exports = { listPlans, getPlan, createPlan, updatePlan, deletePlan, shapePlan };
