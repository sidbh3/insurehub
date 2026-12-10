const { isConnected } = require('../config/db');
const { store, newId } = require('../store/memoryStore');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { paginate } = require('../utils/pagination');
const { createOrder, verifyPayment } = require('../utils/razorpay');
const Payment = require('../models/Payment');
const createPayment = asyncHandler(async (req, res) => {
  const { policyId, amount, method } = req.body;
  if (!amount) throw new ApiError(400, 'amount is required');
  const order = createOrder({ amount, receipt: policyId || `rcpt_${Date.now()}` });
  const data = { user: req.user.id, policy: policyId || null, amount, method: method || 'razorpay', status: 'created', razorpayOrderId: order.id };
  if (isConnected()) { const p = await Payment.create(data); return res.status(201).json({ success: true, data: p, order }); }
  const p = { id: newId(), ...data, createdAt: new Date(), updatedAt: new Date() }; p._id = p.id; store.payments.push(p);
  res.status(201).json({ success: true, data: p, order });
});
const verifyPaymentHandler = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, paymentId } = req.body;
  const result = verifyPayment({ razorpay_order_id, razorpay_payment_id });
  if (!result.verified) throw new ApiError(400, 'Payment verification failed (test stub)');
  const p = store.payments.find(x => x.id === paymentId || x.razorpayOrderId === razorpay_order_id);
  if (p) { p.status = 'paid'; p.razorpayPaymentId = razorpay_payment_id; }
  if (isConnected() && p) await Payment.findByIdAndUpdate(p._id || p.id, { status: 'paid', razorpayPaymentId: razorpay_payment_id });
  res.json({ success: true, verified: true, testMode: true, data: p || null });
});
const listPayments = asyncHandler(async (req, res) => {
  const isPriv = req.user.role === 'admin' || req.user.role === 'agent';
  if (isConnected()) { const f = isPriv ? {} : { user: req.user.id }; const ps = await Payment.find(f).sort({ createdAt: -1 }); const p = paginate(ps, req); return res.json({ success: true, ...p }); }
  let ps = [...store.payments]; if (!isPriv) ps = ps.filter(p => p.user === req.user.id);
  const p = paginate(ps.reverse(), req); res.json({ success: true, ...p });
});
module.exports = { createPayment, verifyPayment: verifyPaymentHandler, listPayments };
