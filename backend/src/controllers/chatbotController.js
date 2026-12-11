const { isConnected } = require('../config/db');
const { store } = require('../store/memoryStore');
const { asyncHandler } = require('../middleware/errorHandler');
const { FAQS } = require('../data/faqData');
const { shapePlan } = require('./planController');
const Plan = require('../models/InsurancePlan');

// InsureBot — a rule-based assistant (no external AI, no API key).
// It answers from two live sources only: the real plan catalogue
// (MongoDB when connected, in-memory sample store otherwise) and the FAQ
// knowledge base in data/faqData.js. It never invents a premium, claim
// ratio, insurer, phone number or policy — unknown questions get an honest
// "I don't know" with a pointer to the Help page.

const CATEGORIES = {
  health: ['health'],
  'family-health': ['family health', 'family'],
  car: ['car', 'motor', 'vehicle'],
  bike: ['bike', 'two-wheeler', 'two wheeler', 'scooter'],
  life: ['life', 'term'],
  travel: ['travel', 'trip', 'holiday'],
  business: ['business', 'shop', 'office'],
};

function formatINR(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN');
}

async function livePlans() {
  if (isConnected()) {
    const plans = await Plan.find({}).populate('provider');
    return plans.map(shapePlan);
  }
  return store.plans.map(shapePlan);
}

function categoryFrom(text) {
  for (const [cat, words] of Object.entries(CATEGORIES)) {
    if (words.some((w) => text.includes(w))) return cat;
  }
  return null;
}

const STOPWORDS = new Set(['what', 'when', 'where', 'which', 'how', 'does', 'the', 'and', 'for', 'with', 'your', 'you', 'can', 'are', 'have', 'from', 'about', 'that', 'this', 'there', 'here', 'please', 'tell']);
function faqSearch(text) {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter((w) => w.length > 2 && !STOPWORDS.has(w));
  let best = null;
  let bestScore = 0;
  for (const f of FAQS) {
    const hay = (f.q + ' ' + f.a + ' ' + f.category).toLowerCase();
    let score = 0;
    for (const w of words) if (hay.includes(w)) score += 1;
    if (f.q.toLowerCase().includes(text)) score += 5;
    if (score > bestScore) { bestScore = score; best = f; }
  }
  return bestScore >= 2 ? best : null;
}

const HELP_SUGGESTIONS = ['Cheapest health plan', 'How do I file a claim?', 'How do I renew?', 'What documents do I need?'];

const postMessage = asyncHandler(async (req, res) => {
  const raw = (req.body?.message || '').toString().trim();
  const text = raw.toLowerCase();
  if (!raw) return res.status(400).json({ success: false, message: 'message is required' });

  let reply = null;
  let suggestions = HELP_SUGGESTIONS;
  let plans = null;

  const has = (...words) => words.some((w) => text.includes(w));

  // Greetings
  if (/^(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/.test(text) || text === 'hi' || text === 'hello') {
    reply = 'Hi! I\'m InsureBot, the InsureHub assistant. I can help with quotes, comparing plans, claims, renewals and payments — all from our sample catalogue. Try asking for the "cheapest health plan", or "how do I file a claim?"';
  }
  // Demo accounts / login
  else if (has('demo', 'login', 'sign in', 'password', 'account')) {
    if (has('forgot', 'reset')) {
      reply = 'To reset your password, use "Forgot password" on the login page. You get a reset token (shown in the demo flow) and can set a new password. Your old password is never stored in readable form.';
    } else {
      reply = 'You can try InsureHub with the demo accounts — no real details needed:\n• Customer: demo@insurehub.in / Demo1234\n• Admin: admin@insurehub.in / Admin1234\n• Agent: agent@insurehub.in / Agent1234\nThe login page has one-click buttons to fill these in. You can also register your own free account.';
    }
    suggestions = ['Cheapest health plan', 'How do I buy a plan?', 'How do I file a claim?'];
  }
  // Cheapest / best plan per category — answered from the LIVE catalogue
  else if (has('cheapest', 'lowest premium', 'best plan', 'best', 'top plan', 'cheapest plan', 'recommend', 'suggest a plan')) {
    const cat = categoryFrom(text) || 'health';
    const all = await livePlans();
    const inCat = all.filter((p) => p.category === cat).sort((a, b) => a.premium - b.premium);
    if (!inCat.length) {
      reply = `I couldn't find any ${cat} plans in the catalogue right now. Try browsing all plans on the Compare page.`;
    } else {
      const top = inCat.slice(0, 3);
      plans = top.map((p) => ({ id: p.id, name: p.name, provider: p.providerName || p.provider, premium: p.premium, coverage: p.coverage, category: p.category }));
      const catLabel = cat.replace('-', ' ');
      reply = `Here are the cheapest ${catLabel} plans in our sample catalogue (sample prices, not live offers):\n` + top.map((p, i) => `${i + 1}. ${p.name} — ${formatINR(p.premium)}/year, cover ${formatINR(p.coverage)} (${p.providerName || p.provider})`).join('\n') + `\n\nTap a plan on the Compare page to see its benefits, add-ons and exclusions before buying.`;
      suggestions = [`Cheapest ${cat === 'health' ? 'car' : 'health'} plan`, 'How do I buy a plan?', 'How do I compare plans?'];
    }
  }
  // Documents
  else if (has('document')) {
    reply = 'For a claim you typically need: the policy document (downloadable as a PDF from your dashboard), identity proof, bills and receipts for the expense, and for motor claims the vehicle registration and photos of the damage. Upload them with the claim form. For buying a plan you need your ID, address proof and category-specific details such as a vehicle number or nominee details.';
    suggestions = ['How do I file a claim?', 'How do I buy a plan?', 'How do I download my policy?'];
  }
  // Claims
  else if (has('claim')) {
    if (has('status', 'track', 'where is my', 'check')) {
      reply = 'To track a claim, sign in and open My Claims on your dashboard. Each claim shows its current status: Submitted, Under Review, Documents Required, Approved, Rejected or Settled — plus a status timeline. You only ever see your own claims.';
    } else {
      reply = 'To file a claim: sign in, go to your dashboard, open My Claims and fill the claim form with the policy, claim amount and a description, then attach supporting documents. You get a claim reference number (like CLM-XXXX) and can track the status from the same page.';
    }
    suggestions = ['What documents do I need?', 'What do the claim statuses mean?', 'How do I renew?'];
  }
  // Renewal
  else if (has('renew')) {
    reply = 'To renew: sign in, go to your dashboard, find the policy under My Policies and use the Renew option. Renew before the end date — policies close to expiry are flagged as Expiring Soon on your dashboard. In this demo the renewal uses the same sample plan premium shown on the plan card.';
    suggestions = ['How do I file a claim?', 'Cheapest health plan', 'What happens after I buy?'];
  }
  // Payment / Razorpay / refund / cancel
  else if (has('payment', 'pay', 'razorpay', 'refund', 'cancel', 'card', 'upi')) {
    if (has('refund', 'cancel')) {
      reply = 'In this demo there is no real money to refund, because payment runs in Razorpay TEST MODE — no real card is charged. You can delete or let a sample policy lapse from your dashboard; no real insurer is involved.';
    } else {
      reply = 'Payment runs through Razorpay in TEST MODE — no real money moves and no real card is charged. The purchase flow creates a test payment, verifies it, and then creates your sample policy instantly. InsureHub never stores your card details.';
    }
    suggestions = ['How do I buy a plan?', 'What happens after I buy?', 'How do I renew?'];
  }
  // Buying / purchase flow
  else if (has('buy', 'purchase', 'how do i get', 'get insurance', 'apply')) {
    reply = 'To buy: compare plans on the Compare page, pick one and choose Buy Now (you\'ll need to sign in). Fill the application form, upload your documents, review, and pay in Razorpay test mode. Your sample policy is created instantly and appears on your dashboard with a downloadable SAMPLE policy PDF.';
    suggestions = ['Cheapest health plan', 'How do I compare plans?', 'What documents do I need?'];
  }
  // Compare / quote
  else if (has('compare')) {
    reply = 'On the Compare page you can add up to 3 plans side by side. The table highlights the lowest premium, highest coverage, best claim-settlement ratio and highest rating, and lists benefits, add-ons, exclusions and the cashless network for each plan.';
    suggestions = ['Cheapest health plan', 'How do I buy a plan?', 'What are add-ons?'];
  }
  else if (has('quote', 'premium', 'price', 'cost', 'how much')) {
    reply = 'You can get a quote without signing in: pick a category and fill the multi-step quote form — for example age and city for health, or vehicle details for motor. You get an estimated premium instantly. The figures are sample estimates, not live quotes. Want a concrete example? Ask me for the "cheapest health plan".';
    suggestions = ['Cheapest health plan', 'Cheapest car plan', 'How do I buy a plan?'];
  }
  // Policy download / my policies
  else if (has('policy pdf', 'download', 'my polic')) {
    reply = 'To download your policy PDF, sign in, open My Policies on your dashboard and choose Download on the policy. The PDF is watermarked SAMPLE / DEMO POLICY — NOT REAL INSURANCE, because InsureHub issues demo records, not real policies.';
    suggestions = ['How do I file a claim?', 'How do I renew?', 'How do I buy a plan?'];
  }
  // Contact / human support
  else if (has('contact', 'support', 'human', 'call', 'phone', 'email', 'talk to')) {
    reply = 'There is no live human support line in this demo — I\'m a rule-based bot, not a person. For written help, see the Help page (/help) or the Contact page, or email support@insurehub.in (a demo address — replies are not monitored as a live support desk).';
    suggestions = ['How do I file a claim?', 'Cheapest health plan', 'What are the demo accounts?'];
  }
  // What is InsureHub / disclaimer
  else if (has('what is insurehub', 'real insurance', 'real company', 'is this real', 'is insurehub real')) {
    reply = 'InsureHub is a demo insurance marketplace, not a real insurance company. All 5 providers, 18 plans, premiums and claim-settlement figures are fictional sample data for demonstration — nothing here is a live offer, a real insurer, or a real insurance contract.';
    suggestions = ['Cheapest health plan', 'How do I buy a plan?', 'What are the demo accounts?'];
  }
  // FAQ knowledge base fallback
  else {
    const faq = faqSearch(text);
    if (faq) {
      reply = faq.a;
      suggestions = ['Cheapest health plan', 'How do I file a claim?', 'How do I renew?'];
    }
  }

  // Honest fallback — never invent an answer.
  if (!reply) {
    reply = 'I don\'t know the answer to that — I\'m a simple rule-based assistant, not a live AI, and I won\'t guess. I can help with quotes, comparing plans, claims, renewals, payments and demo accounts. For everything else, the Help page (/help) has 24 answered questions, or you can reach us from the Contact page.';
    suggestions = HELP_SUGGESTIONS;
  }

  res.json({ success: true, data: { reply, suggestions, ...(plans ? { plans } : {}) } });
});

module.exports = { postMessage };
