const { isConnected } = require('../config/db');
const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const { generatePolicyPdf } = require('../utils/pdf');
const { shapePlan } = require('./planController');
const Policy = require('../models/Policy');
function policyNumber(){ return `IH-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; }
const createPolicy = asyncHandler(async (req, res) => {
  const { planId, startDate } = req.body;
  const plan = store.plans.find(p => p.id === planId) || null;
  if (!plan && !isConnected()) throw new ApiError(404, 'Plan not found');
  const start = startDate ? new Date(startDate) : new Date();
  const end = new Date(start); end.setFullYear(end.getFullYear() + (plan?.durationYears || 1));
  const data = { user: req.user.id, plan: planId, policyNumber: policyNumber(), startDate: start, endDate: end, premium: plan?.premium || req.body.premium, coverage: plan?.coverage || req.body.coverage, status: 'active', payment: req.body.paymentId || null };
  if (isConnected()) { const p = await Policy.create({ ...data, plan: planId }); return res.status(201).json({ success: true, data: p }); }
  const p = { id: newId(), ...data, planName: plan?.name, createdAt: new Date(), updatedAt: new Date() }; p._id = p.id; store.policies.push(p);
  res.status(201).json({ success: true, data: p });
});
const listPolicies = asyncHandler(async (req, res) => {
  const isPriv = req.user.role === 'admin' || req.user.role === 'agent';
  if (isConnected()) { const f = isPriv ? {} : { user: req.user.id }; const ps = await Policy.find(f).populate('plan').sort({ createdAt: -1 }); const p = paginate(ps, req); return res.json({ success: true, ...p }); }
  let ps = [...store.policies]; if (!isPriv) ps = ps.filter(p => p.user === req.user.id);
  const p = paginate(ps.reverse(), req); res.json({ success: true, ...p });
});
const getPolicy = asyncHandler(async (req, res) => {
  const p = store.policies.find(x => x.id === req.params.id) || (isConnected() ? await Policy.findById(req.params.id).populate('plan') : null);
  if (!p) throw new ApiError(404, 'Policy not found');
  if (req.user.role === 'customer' && (p.user || '').toString() !== req.user.id) throw new ApiError(403, 'Not your policy');
  res.json({ success: true, data: p });
});
const downloadPolicyPdf = asyncHandler(async (req, res) => {
  const p = store.policies.find(x => x.id === req.params.id) || (isConnected() ? await Policy.findById(req.params.id).populate('plan') : null);
  if (!p) throw new ApiError(404, 'Policy not found');
  if (req.user.role === 'customer' && (p.user || '').toString() !== req.user.id) throw new ApiError(403, 'Not your policy');
  const plan = store.plans.find(x => x.id === (p.plan?.toString?.() || p.plan)) || (p.plan && typeof p.plan === 'object' ? shapePlan(p.plan) : null);
  const user = store.users.find(u => u.id === (p.user || '').toString());
  const buf = await generatePolicyPdf(p, plan || { name: p.planName }, user);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="policy-${p.policyNumber}.pdf"`);
  res.send(buf);
});
module.exports = { createPolicy, listPolicies, getPolicy, downloadPolicyPdf };
