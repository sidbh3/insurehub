// Shared FAQ knowledge base — the same questions power the /help page and
// the InsureBot chatbot. Keep this in sync with frontend/src/data/faqData.js.
// Every answer matches how InsureHub actually works today (demo/test mode):
// sample plans, Razorpay TEST MODE, JWT login, demo accounts. Nothing here
// claims real insurer issuance, real settlement times or live premiums.
const FAQ_CATEGORIES = [
  'Buying & Quotes',
  'Claims',
  'Payments & Purchase',
  'Renewals',
  'My Account & Policies',
  'Plans & Coverage',
];

const FAQS = [
  // Buying & Quotes
  { category: 'Buying & Quotes', q: 'Do I need an account to get a quote?', a: 'No. You can get a quote and compare plans without signing in. An account is only needed to buy a policy, file and track claims, and manage renewals from your dashboard.' },
  { category: 'Buying & Quotes', q: 'How does the quotation form work?', a: 'Pick a category (Health, Car, Bike, Life, Travel, Family Health or Business) and fill the multi-step form — for example age and city for health, or vehicle details for motor. You get an estimated premium instantly, and your quotation is saved to your account when you are signed in.' },
  { category: 'Buying & Quotes', q: 'How do I compare plans?', a: 'On the Compare page you can add up to 3 plans side by side. The table highlights the lowest premium, highest coverage, best claim-settlement ratio and highest rating, and lists benefits, add-ons, exclusions and the cashless network for each plan.' },
  { category: 'Buying & Quotes', q: 'What details do I need before buying?', a: 'Your name, email, phone, date of birth and address, plus category-specific details such as vehicle registration number for motor plans or nominee details for term life. You upload supporting documents during the purchase flow.' },
  // Claims
  { category: 'Claims', q: 'How do I file a claim?', a: 'Sign in, go to your dashboard and open My Claims, then fill the claim form with the policy, claim amount and a description, and attach supporting documents. You get a claim reference number (like CLM-XXXX) and can track it from the same page.' },
  { category: 'Claims', q: 'What do the claim statuses mean?', a: 'Submitted — your claim was received. Under Review — it is being checked. Documents Required — the team needs more documents from you. Approved — accepted and moving to settlement. Rejected — declined (the reason is shown). Settled — the claim is closed and paid out in the demo record.' },
  { category: 'Claims', q: 'What documents do I need for a claim?', a: 'It depends on the plan, but typically: the policy document (downloadable as a PDF from your dashboard), identity proof, bills and receipts for the expense, and for motor claims the vehicle registration and photos of the damage. Upload them with the claim form.' },
  { category: 'Claims', q: 'How do I track my claim?', a: 'From your dashboard, open My Claims. Each claim shows its current status and a timeline. If the status is Documents Required, you can see what is missing and upload it there. You only ever see your own claims.' },
  // Payments & Purchase
  { category: 'Payments & Purchase', q: 'How does payment work?', a: 'Payment runs through Razorpay in TEST MODE — no real money moves and no real card is charged. The purchase flow creates a test payment, verifies it, and then creates your sample policy instantly.' },
  { category: 'Payments & Purchase', q: 'What happens after I buy a plan?', a: 'Your sample policy appears in your dashboard immediately with a policy number (like IH-2026-XXXXXX), start and end dates, premium and coverage. You can download a clearly watermarked SAMPLE policy PDF. It is a demo record, not a real insurance contract.' },
  { category: 'Payments & Purchase', q: 'Can I cancel a policy or get a refund?', a: 'In this demo there is no real money to refund, because payment is in Razorpay test mode. You can delete or let a sample policy lapse from your dashboard, and a cancelled demo policy is simply removed from your records — no real insurer is involved.' },
  { category: 'Payments & Purchase', q: 'Is my payment information safe?', a: 'Yes — InsureHub never stores your card details. Test payments are handled by Razorpay, passwords are hashed with bcrypt, and your account is protected with JWT access and refresh tokens.' },
  // Renewals
  { category: 'Renewals', q: 'How do I renew a policy?', a: 'Go to your dashboard, find the policy under My Policies and use the Renew option. Renewal extends the policy for another term at the plan premium shown, and the renewed policy appears in your list with new dates.' },
  { category: 'Renewals', q: 'When should I renew?', a: 'Before the policy end date shown on your dashboard. Policies close to expiry are flagged as Expiring Soon on your dashboard overview, so you can renew in time and avoid a gap in cover.' },
  { category: 'Renewals', q: 'Does the premium change on renewal?', a: 'In this demo the renewal uses the same sample plan premium shown on the plan card. Real insurers re-price at renewal — InsureHub shows sample premiums only, so the figure here is for demonstration.' },
  { category: 'Renewals', q: 'What happens if I miss the renewal date?', a: 'The policy shows as expired on your dashboard and the cover period ends. You can buy a fresh policy from the Plans page at any time — in the demo there is no late fee or penalty.' },
  // My Account & Policies
  { category: 'My Account & Policies', q: 'What are the demo login accounts?', a: 'Customer: demo@insurehub.in / Demo1234. Admin: admin@insurehub.in / Admin1234. Agent: agent@insurehub.in / Agent1234. The login page has one-click buttons to fill these in.' },
  { category: 'My Account & Policies', q: 'I forgot my password. What do I do?', a: 'Use "Forgot password" on the login page. You receive a reset token (shown in the demo flow) and can set a new password. Your old password is never stored in readable form.' },
  { category: 'My Account & Policies', q: 'How do I download my policy PDF?', a: 'Sign in, open My Policies on your dashboard and choose Download on the policy. The PDF is watermarked SAMPLE / DEMO POLICY — NOT REAL INSURANCE, because InsureHub issues demo records, not real policies.' },
  { category: 'My Account & Policies', q: 'How do I update my profile or change my password?', a: 'From your dashboard, open Profile. You can edit your name, phone, address and family members, and change your password from the same page. Only you can see your own policies, quotations, payments and claims.' },
  // Plans & Coverage
  { category: 'Plans & Coverage', q: 'Is InsureHub a real insurance company?', a: 'No. InsureHub is a demo insurance marketplace. All 5 providers, 18 plans, premiums and claim-settlement figures are fictional sample data for demonstration — nothing here is a live offer, a real insurer, or a real insurance contract.' },
  { category: 'Plans & Coverage', q: 'What does cashless cover mean?', a: 'For health plans marked cashless, treatment at a network hospital is settled directly with the hospital instead of you paying first and claiming later. The network size (for example 9,000+ hospitals) is shown on each plan card — these are sample figures.' },
  { category: 'Plans & Coverage', q: 'What are add-ons and exclusions?', a: 'Add-ons are optional extras you can include, such as critical-illness or zero-depreciation cover. Exclusions are situations a plan does not cover, such as pre-existing diseases during a waiting period. Both are listed on every plan card — read them before buying.' },
  { category: 'Plans & Coverage', q: 'Which plan is best for me?', a: 'It depends on your needs: compare up to 3 plans by premium, coverage, claim-settlement ratio and benefits. You can also ask InsureBot (bottom-right chat button) for the cheapest plan in any category, for example "cheapest health plan", and it will show the top 3 from the live catalogue.' },
];

module.exports = { FAQ_CATEGORIES, FAQS };
