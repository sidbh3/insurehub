// ─────────────────────────────────────────────────────────────────────────────
// InsureHub — sample / demo data (fictional providers & plans).
// These are SAMPLE offers for demo purposes only — not live insurance offers.
// Must match the backend seed data.
// ─────────────────────────────────────────────────────────────────────────────

export const PROVIDERS = [
  { id: 'safeguard', name: 'SafeGuard Insurance', tagline: 'Protection you can count on', color: '#2563EB', initials: 'SG' },
  { id: 'trustlife', name: 'TrustLife Assurance', tagline: 'Life, secured for generations', color: '#0B1F3A', initials: 'TL' },
  { id: 'healthfirst', name: 'HealthFirst Insurance', tagline: 'Health first, always', color: '#059669', initials: 'HF' },
  { id: 'drivesure', name: 'DriveSure Motors', tagline: 'Drive with total confidence', color: '#D97706', initials: 'DS' },
  { id: 'travelsafe', name: 'TravelSafe Global', tagline: 'Travel the world, worry-free', color: '#7C3AED', initials: 'TS' },
]

export const providerByName = (name) =>
  PROVIDERS.find((p) => p.name === name) || { name, color: '#475569', initials: name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() }

export const CATEGORIES = [
  { id: 'health', label: 'Health Insurance', short: 'Health', description: 'Cashless hospitalisation cover for you and your family.' },
  { id: 'car', label: 'Car Insurance', short: 'Car', description: 'Comprehensive & third-party cover for your car.' },
  { id: 'bike', label: 'Bike Insurance', short: 'Bike', description: 'Affordable two-wheeler cover with quick claims.' },
  { id: 'life', label: 'Term Life Insurance', short: 'Term Life', description: 'High life cover at low premiums for your family.' },
  { id: 'travel', label: 'Travel Insurance', short: 'Travel', description: 'Worldwide trip protection, medical & baggage.' },
  { id: 'family-health', label: 'Family Health Insurance', short: 'Family Health', description: 'One floater plan covering the whole family.' },
  { id: 'business', label: 'Business Insurance', short: 'Business', description: 'Protect your business, assets & liability.' },
]

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0]

// id, category, provider, name, premium INR/yr, coverage INR
export const SAMPLE_PLANS = [
  {
    id: 'p1', category: 'health', provider: 'HealthFirst Insurance', name: 'HealthFirst Vital Care',
    premium: 8499, coverage: 500000, durationYears: 1,
    benefits: ['Cashless hospitalisation at 8,500+ hospitals', 'Pre & post hospitalisation expenses covered', 'Day-care procedures included', 'Annual health check-up free'],
    exclusions: ['Pre-existing diseases (first 2 years)', 'Cosmetic surgery', 'Dental treatment unless accidental'],
    addOns: ['Maternity cover', 'OPD add-on', 'Critical illness rider'],
    cashless: true, hospitalNetwork: '8,500+ hospitals', claimSettlementRatio: 96, rating: 4.5, popular: false,
  },
  {
    id: 'p2', category: 'health', provider: 'SafeGuard Insurance', name: 'SafeGuard Health Shield',
    premium: 12999, coverage: 1000000, durationYears: 1,
    benefits: ['Cashless hospitalisation at 9,200+ hospitals', 'No room-rent limit', 'Restoration benefit — 100% sum insured refill', 'Free annual health check-up for all members'],
    exclusions: ['Pre-existing diseases (first 2 years)', 'Cosmetic surgery', 'Alternative treatments beyond limit'],
    addOns: ['Super top-up', 'Maternity cover', 'OPD add-on'],
    cashless: true, hospitalNetwork: '9,200+ hospitals', claimSettlementRatio: 97, rating: 4.7, popular: true,
  },
  {
    id: 'p3', category: 'health', provider: 'SafeGuard Insurance', name: 'SafeGuard Critical Care',
    premium: 15999, coverage: 2000000, durationYears: 1,
    benefits: ['Lump-sum payout on 36 critical illnesses', 'Cashless hospitalisation at 9,200+ hospitals', 'Second medical opinion', 'No-claim bonus up to 50%'],
    exclusions: ['Pre-existing diseases (first 3 years)', 'Self-inflicted injuries', 'HIV/AIDS related treatment'],
    addOns: ['Critical illness rider', 'Personal accident cover', 'Hospital cash'],
    cashless: true, hospitalNetwork: '9,200+ hospitals', claimSettlementRatio: 95, rating: 4.6, popular: false,
  },
  {
    id: 'p4', category: 'family-health', provider: 'HealthFirst Insurance', name: 'HealthFirst Family Plus',
    premium: 18499, coverage: 1500000, durationYears: 1,
    benefits: ['Floater cover for up to 6 family members', 'Cashless hospitalisation at 8,500+ hospitals', 'Maternity & newborn cover included', 'Free health check-ups for the family'],
    exclusions: ['Pre-existing diseases (first 2 years)', 'Cosmetic surgery', 'Fertility treatments'],
    addOns: ['Maternity cover', 'OPD add-on', 'Critical illness rider'],
    cashless: true, hospitalNetwork: '8,500+ hospitals', claimSettlementRatio: 96, rating: 4.6, popular: false,
  },
  {
    id: 'p5', category: 'family-health', provider: 'SafeGuard Insurance', name: 'SafeGuard Family Health',
    premium: 21999, coverage: 2500000, durationYears: 1,
    benefits: ['Floater cover for up to 6 family members', 'Cashless hospitalisation at 9,200+ hospitals', 'Restoration benefit — 100% refill', 'No room-rent limit & no-claim bonus'],
    exclusions: ['Pre-existing diseases (first 2 years)', 'Cosmetic surgery', 'Dental treatment unless accidental'],
    addOns: ['Super top-up', 'Maternity cover', 'Hospital cash'],
    cashless: true, hospitalNetwork: '9,200+ hospitals', claimSettlementRatio: 97, rating: 4.8, popular: false,
  },
  {
    id: 'p6', category: 'car', provider: 'DriveSure Motors', name: 'DriveSure Car Protect',
    premium: 9299, coverage: 750000, durationYears: 1,
    benefits: ['Own damage + third-party cover', 'Zero depreciation add-on available', '24×7 roadside assistance', 'Cashless repairs at 4,000+ garages'],
    exclusions: ['Driving without a valid licence', 'Wear & tear / mechanical breakdown', 'Use for commercial purposes'],
    addOns: ['Zero depreciation', 'Engine protection', 'Roadside assistance'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 94, rating: 4.6, popular: true,
  },
  {
    id: 'p7', category: 'car', provider: 'SafeGuard Insurance', name: 'SafeGuard Motor Comprehensive',
    premium: 11499, coverage: 1000000, durationYears: 1,
    benefits: ['Own damage + third-party cover', 'Zero depreciation included', 'Engine & gearbox protection', 'Cashless repairs at 5,500+ garages'],
    exclusions: ['Driving without a valid licence', 'Wear & tear / mechanical breakdown', 'Consequential loss'],
    addOns: ['Return to invoice', 'Key replacement', 'Consumables cover'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 97, rating: 4.7, popular: false,
  },
  {
    id: 'p8', category: 'car', provider: 'DriveSure Motors', name: 'DriveSure Third Party Plus',
    premium: 3499, coverage: 1500000, durationYears: 1,
    benefits: ['Third-party liability up to ₹15 lakh', 'Personal accident cover ₹15 lakh', 'Legal liability cover', 'Quick online renewal'],
    exclusions: ['Own damage not covered', 'Driving without a valid licence', 'Use for commercial purposes'],
    addOns: ['Personal accident cover', 'Roadside assistance'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 93, rating: 4.2, popular: false,
  },
  {
    id: 'p9', category: 'bike', provider: 'DriveSure Motors', name: 'DriveSure Bike Secure',
    premium: 2199, coverage: 150000, durationYears: 1,
    benefits: ['Own damage + third-party cover', 'Personal accident cover ₹15 lakh', 'Cashless repairs at 3,200+ garages', '24×7 roadside assistance'],
    exclusions: ['Driving without a valid licence', 'Wear & tear', 'Racing or speed trials'],
    addOns: ['Zero depreciation', 'Roadside assistance', 'Engine protection'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 94, rating: 4.5, popular: false,
  },
  {
    id: 'p10', category: 'bike', provider: 'SafeGuard Insurance', name: 'SafeGuard Two-Wheeler Plus',
    premium: 2899, coverage: 200000, durationYears: 1,
    benefits: ['Own damage + third-party cover', 'Zero depreciation included', 'Personal accident cover ₹15 lakh', 'Cashless repairs at 4,800+ garages'],
    exclusions: ['Driving without a valid licence', 'Wear & tear', 'Use for hire or reward'],
    addOns: ['Zero depreciation', 'Consumables cover', 'Key replacement'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 96, rating: 4.6, popular: false,
  },
  {
    id: 'p11', category: 'bike', provider: 'DriveSure Motors', name: 'DriveSure Bike Essential',
    premium: 1499, coverage: 100000, durationYears: 1,
    benefits: ['Third-party liability cover', 'Personal accident cover ₹15 lakh', 'Quick online renewal', 'No inspection for renewals'],
    exclusions: ['Own damage not covered', 'Driving without a valid licence', 'Racing or speed trials'],
    addOns: ['Personal accident cover', 'Roadside assistance'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 92, rating: 4.3, popular: false,
  },
  {
    id: 'p12', category: 'life', provider: 'TrustLife Assurance', name: 'TrustLife Term Secure',
    premium: 7200, coverage: 10000000, durationYears: 20,
    benefits: ['₹1 Cr life cover at low premium', 'Terminal illness benefit', 'Tax benefits under 80C & 10(10D)', 'Flexible payout — lump sum or monthly income'],
    exclusions: ['Suicide within first 12 months', 'Death due to undisclosed pre-existing illness', 'Death during illegal activity'],
    addOns: ['Accidental death benefit', 'Critical illness rider', 'Waiver of premium'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 98, rating: 4.8, popular: true,
  },
  {
    id: 'p13', category: 'life', provider: 'TrustLife Assurance', name: 'TrustLife Life Protect Plus',
    premium: 12500, coverage: 20000000, durationYears: 25,
    benefits: ['₹2 Cr life cover', 'Return of premium option available', 'Terminal illness benefit', 'Tax benefits under 80C & 10(10D)'],
    exclusions: ['Suicide within first 12 months', 'Death due to undisclosed pre-existing illness', 'Death during illegal activity'],
    addOns: ['Accidental death benefit', 'Critical illness rider', 'Income benefit rider'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 98, rating: 4.7, popular: false,
  },
  {
    id: 'p14', category: 'life', provider: 'SafeGuard Insurance', name: 'SafeGuard Term Life',
    premium: 6800, coverage: 7500000, durationYears: 20,
    benefits: ['₹75 lakh life cover', 'Accidental death benefit included', 'Tax benefits under 80C & 10(10D)', 'Spouse cover option'],
    exclusions: ['Suicide within first 12 months', 'Death due to undisclosed pre-existing illness', 'Death during illegal activity'],
    addOns: ['Critical illness rider', 'Waiver of premium'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 96, rating: 4.5, popular: false,
  },
  {
    id: 'p15', category: 'travel', provider: 'TravelSafe Global', name: 'TravelSafe World Explorer',
    premium: 1999, coverage: 2500000, durationYears: 1,
    benefits: ['Worldwide medical cover up to ₹25 lakh', 'Trip cancellation & interruption', 'Lost baggage & passport assistance', '24×7 global emergency helpline'],
    exclusions: ['Pre-existing medical conditions', 'Adventure sports without add-on', 'Travel against medical advice'],
    addOns: ['Adventure sports cover', 'Visa fee protection', 'Cruise cover'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 95, rating: 4.7, popular: true,
  },
  {
    id: 'p16', category: 'travel', provider: 'TravelSafe Global', name: 'TravelSafe Asia Trip',
    premium: 1299, coverage: 1000000, durationYears: 1,
    benefits: ['Asia-wide medical cover up to ₹10 lakh', 'Trip delay & cancellation cover', 'Lost baggage assistance', '24×7 emergency helpline'],
    exclusions: ['Pre-existing medical conditions', 'Adventure sports without add-on', 'Travel against medical advice'],
    addOns: ['Adventure sports cover', 'Visa fee protection'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 94, rating: 4.4, popular: false,
  },
  {
    id: 'p17', category: 'travel', provider: 'SafeGuard Insurance', name: 'SafeGuard Travel Shield',
    premium: 2499, coverage: 5000000, durationYears: 1,
    benefits: ['Worldwide medical cover up to ₹50 lakh', 'Trip cancellation & flight delay', 'Baggage loss & home burglary cover', 'Emergency cash advance'],
    exclusions: ['Pre-existing medical conditions', 'Adventure sports without add-on', 'War or civil unrest'],
    addOns: ['Adventure sports cover', 'Cruise cover', 'Gadget cover'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 97, rating: 4.8, popular: false,
  },
  {
    id: 'p18', category: 'business', provider: 'SafeGuard Insurance', name: 'SafeGuard Business Protect',
    premium: 24999, coverage: 5000000, durationYears: 1,
    benefits: ['Fire & burglary cover for premises', 'Public & product liability', 'Business interruption cover', 'Employee group accident cover'],
    exclusions: ['Wilful damage or fraud', 'War or nuclear risks', 'Wear & tear of machinery'],
    addOns: ['Cyber liability', 'Directors & officers cover', 'Machinery breakdown'],
    cashless: false, hospitalNetwork: null, claimSettlementRatio: 95, rating: 4.5, popular: false,
  },
]

export const planById = (id) => SAMPLE_PLANS.find((p) => p.id === id)

// ── Dashboard demo data ──────────────────────────────────────────────────────

export const SAMPLE_POLICIES = [
  {
    id: 'pol1', policyNo: 'IH-HL-2026-004821', planId: 'p2', planName: 'SafeGuard Health Shield',
    provider: 'SafeGuard Insurance', category: 'health', premium: 12999, coverage: 1000000,
    startDate: '2026-01-15', endDate: '2027-01-14', status: 'Active', holderName: 'Demo User',
  },
  {
    id: 'pol2', policyNo: 'IH-CR-2026-001934', planId: 'p6', planName: 'DriveSure Car Protect',
    provider: 'DriveSure Motors', category: 'car', premium: 9299, coverage: 750000,
    startDate: '2026-03-01', endDate: '2027-02-28', status: 'Active', holderName: 'Demo User',
  },
  {
    id: 'pol3', policyNo: 'IH-LF-2025-000512', planId: 'p12', planName: 'TrustLife Term Secure',
    provider: 'TrustLife Assurance', category: 'life', premium: 7200, coverage: 10000000,
    startDate: '2025-06-10', endDate: '2026-06-09', status: 'Expiring Soon', holderName: 'Demo User',
  },
]

export const SAMPLE_CLAIMS = [
  {
    id: 'clm1', refNo: 'CLM-8421', policyNo: 'IH-HL-2026-004821', planName: 'SafeGuard Health Shield',
    type: 'Hospitalisation', amount: 48500, status: 'Approved', filedDate: '2026-11-02',
    documents: ['hospital-bill.pdf', 'discharge-summary.pdf'],
    timeline: [
      { label: 'Claim filed', date: '2026-11-02', done: true },
      { label: 'Documents verified', date: '2026-11-04', done: true },
      { label: 'Claim approved', date: '2026-11-07', done: true },
      { label: 'Amount settled', date: '2026-11-09', done: true },
    ],
  },
  {
    id: 'clm2', refNo: 'CLM-9173', policyNo: 'IH-CR-2026-001934', planName: 'DriveSure Car Protect',
    type: 'Accident — own damage', amount: 32000, status: 'Under Review', filedDate: '2026-12-05',
    documents: ['damage-photos.zip', 'fir-copy.pdf'],
    timeline: [
      { label: 'Claim filed', date: '2026-12-05', done: true },
      { label: 'Documents verified', date: '2026-12-06', done: true },
      { label: 'Surveyor inspection', date: 'Pending', done: false },
      { label: 'Amount settled', date: 'Pending', done: false },
    ],
  },
]

export const SAMPLE_LEADS = [
  { id: 'lead1', name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '+91 98765 43210', category: 'health', planInterest: 'SafeGuard Health Shield', status: 'New', source: 'Website quote', createdAt: '2026-12-09', notes: 'Looking for family floater, 2 adults + 1 child.' },
  { id: 'lead2', name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+91 98111 22334', category: 'car', planInterest: 'DriveSure Car Protect', status: 'Contacted', source: 'Website quote', createdAt: '2026-12-08', notes: 'Wants zero-dep add-on for 2023 Hyundai Creta.' },
  { id: 'lead3', name: 'Rohan Mehta', email: 'rohan.mehta@example.com', phone: '+91 99887 76655', category: 'life', planInterest: 'TrustLife Term Secure', status: 'Interested', source: 'Referral', createdAt: '2026-12-07', notes: '₹1 Cr cover, needs help with medical test slot.' },
  { id: 'lead4', name: 'Sneha Iyer', email: 'sneha.iyer@example.com', phone: '+91 90000 11223', category: 'travel', planInterest: 'TravelSafe World Explorer', status: 'Converted', source: 'Website quote', createdAt: '2026-12-05', notes: 'Purchased World Explorer for Europe trip.' },
  { id: 'lead5', name: 'Vikram Singh', email: 'vikram.singh@example.com', phone: '+91 91234 56789', category: 'bike', planInterest: 'SafeGuard Two-Wheeler Plus', status: 'Not Interested', source: 'Website quote', createdAt: '2026-12-04', notes: 'Renewed elsewhere.' },
]

export const SAMPLE_QUOTATIONS = [
  { id: 'q1', category: 'health', planName: 'SafeGuard Health Shield', premium: 12999, coverage: 1000000, name: 'Demo User', mobile: '+91 98765 00000', city: 'Mumbai', createdAt: '2026-12-09', status: 'Pending' },
  { id: 'q2', category: 'car', planName: 'DriveSure Car Protect', premium: 9299, coverage: 750000, name: 'Demo User', mobile: '+91 98765 00000', city: 'Delhi', createdAt: '2026-12-08', status: 'Converted' },
  { id: 'q3', category: 'life', planName: 'TrustLife Term Secure', premium: 7200, coverage: 10000000, name: 'Demo User', mobile: '+91 98765 00000', city: 'Bengaluru', createdAt: '2026-12-06', status: 'Pending' },
]

// Demo accounts (client-side demo auth — no real credentials)
export const DEMO_USERS = [
  { email: 'demo@insurehub.in', password: 'Demo1234', role: 'customer', name: 'Demo User', phone: '+91 98765 00000' },
  { email: 'admin@insurehub.in', password: 'Admin1234', role: 'admin', name: 'Admin User', phone: '+91 98765 00001' },
  { email: 'agent@insurehub.in', password: 'Agent1234', role: 'agent', name: 'Agent User', phone: '+91 98765 00002' },
]
