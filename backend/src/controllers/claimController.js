const { isConnected } = require('../config/db');
const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const { uploadFile } = require('../utils/cloudinary');
const mongoose = require('mongoose');
const Claim = require('../models/Claim');
const Policy = require('../models/Policy');
function claimNumber(){ return `CLM-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2,5).toUpperCase()}`; }
const createClaim = asyncHandler(async (req, res) => {
  const { policyId, amount, description } = req.body;
  if (!policyId || !amount || !description) throw new ApiError(400, 'policyId, amount and description are required');
  const docs = [];
  if (req.files) for (const f of req.files) { const up = await uploadFile(f.path); docs.push(up.url); }
  // policyId may be a policy number (IH-...) instead of an ObjectId — resolve it.
  let resolvedPolicyId = policyId;
  if (isConnected() && !mongoose.Types.ObjectId.isValid(policyId)) {
    const pol = await Policy.findOne({ policyNumber: policyId });
    if (!pol) throw new ApiError(404, 'Policy not found');
    resolvedPolicyId = pol._id;
  }
  const data = { user: req.user.id, policy: resolvedPolicyId, claimNumber: claimNumber(), amount: Number(amount), description, status: 'Submitted', documents: docs };
  if (isConnected()) { const c = await Claim.create(data); return res.status(201).json({ success: true, data: c }); }
  const c = { id: newId(), ...data, createdAt: new Date(), updatedAt: new Date() }; c._id = c.id; store.claims.push(c);
  res.status(201).json({ success: true, data: c });
});
const listClaims = asyncHandler(async (req, res) => {
  const isPriv = req.user.role === 'admin' || req.user.role === 'agent';
  if (isConnected()) { const f = isPriv ? {} : { user: req.user.id }; const cs = await Claim.find(f).sort({ createdAt: -1 }); const p = paginate(cs, req); return res.json({ success: true, ...p }); }
  let cs = [...store.claims]; if (!isPriv) cs = cs.filter(c => c.user === req.user.id);
  const p = paginate(cs.reverse(), req); res.json({ success: true, ...p });
});
const getClaim = asyncHandler(async (req, res) => {
  const c = store.claims.find(x => x.id === req.params.id) || (isConnected() ? await Claim.findById(req.params.id) : null);
  if (!c) throw new ApiError(404, 'Claim not found');
  if (req.user.role === 'customer' && (c.user || '').toString() !== req.user.id) throw new ApiError(403, 'Not your claim');
  res.json({ success: true, data: c });
});
const updateClaimStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (isConnected()) { const c = await Claim.findByIdAndUpdate(req.params.id, { status }, { new: true }); if (!c) throw new ApiError(404, 'Claim not found'); return res.json({ success: true, data: c }); }
  const c = store.claims.find(x => x.id === req.params.id); if (!c) throw new ApiError(404, 'Claim not found');
  c.status = status; res.json({ success: true, data: c });
});
module.exports = { createClaim, listClaims, getClaim, updateClaimStatus };
