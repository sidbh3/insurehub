const { store } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { shapePlan } = require('./planController');
const comparePlans = asyncHandler(async (req, res) => {
  const { planIds } = req.body;
  if (!Array.isArray(planIds) || planIds.length < 2) throw new ApiError(400, 'planIds must be an array of 2–3 plan ids');
  if (planIds.length > 3) throw new ApiError(400, 'Compare up to 3 plans at a time');
  const plans = planIds.map(id => store.plans.find(p => p.id === id || p._id === id)).filter(Boolean).map(shapePlan);
  if (plans.length !== planIds.length) throw new ApiError(404, 'One or more plans not found');
  const fields = ['premium', 'coverage', 'rating', 'claimSettlementRatio', 'durationYears', 'cashless'];
  const differences = {};
  fields.forEach(f => { const vals = plans.map(p => p[f]); differences[f] = { values: vals, differs: new Set(vals.map(String)).size > 1 }; });
  const cheapest = plans.reduce((a, b) => (a.premium <= b.premium ? a : b));
  const bestCoverage = plans.reduce((a, b) => (a.coverage >= b.coverage ? a : b));
  const bestRated = plans.reduce((a, b) => ((a.rating || 0) >= (b.rating || 0) ? a : b));
  res.json({ success: true, data: { plans, differences, summary: { cheapest: cheapest.id, bestCoverage: bestCoverage.id, bestRated: bestRated.id } } });
});
module.exports = { comparePlans };
