// Razorpay TEST-mode stub: creates a fake order, never charges real money.
const config = require('../config');
function createOrder({ amount, currency = 'INR', receipt }) {
  const order = { id: `order_test_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, amount: Math.round(amount * 100), currency, receipt: receipt || `rcpt_${Date.now()}`, status: 'created', testMode: true, keyId: config.razorpayKeyId };
  console.log('[razorpay stub] order created', order.id, 'amount(paise)', order.amount);
  return order;
}
function verifyPayment({ razorpay_order_id, razorpay_payment_id }) {
  // Stub: in test mode any non-empty ids are accepted as verified.
  const ok = Boolean(razorpay_order_id && razorpay_payment_id);
  console.log('[razorpay stub] verify', razorpay_order_id, razorpay_payment_id, '=>', ok);
  return { verified: ok, testMode: true };
}
module.exports = { createOrder, verifyPayment };
