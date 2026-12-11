// Seed data — fictional providers/plans. Must match frontend sample data exactly.
// Run: npm run seed  (requires MONGO_URI; otherwise just exports the data)
const SEED_PROVIDERS = [
  { id: 'prov-safeguard', name: 'SafeGuard Insurance', logo: '', description: 'Trusted insurer offering health, motor, life and business cover with fast claims.', claimSettlementRatio: 96, rating: 4.6, active: true },
  { id: 'prov-trustlife', name: 'TrustLife Assurance', logo: '', description: 'Life insurance specialist focused on term plans and family protection.', claimSettlementRatio: 98, rating: 4.7, active: true },
  { id: 'prov-healthfirst', name: 'HealthFirst Insurance', logo: '', description: 'Health-first insurer with a wide cashless hospital network.', claimSettlementRatio: 95, rating: 4.5, active: true },
  { id: 'prov-drivesure', name: 'DriveSure Motors', logo: '', description: 'Motor insurance for cars and bikes with quick, hassle-free claims.', claimSettlementRatio: 93, rating: 4.4, active: true },
  { id: 'prov-travelsafe', name: 'TravelSafe Global', logo: '', description: 'Travel insurance for trips across Asia and worldwide.', claimSettlementRatio: 94, rating: 4.5, active: true },
];
const P = (id, category, provider, name, premium, coverage, durationYears, benefits, exclusions, addOns, cashless, hospitalNetwork, csr, rating, popular) =>
  ({ id, category, provider, name, premium, coverage, durationYears, benefits, exclusions, addOns, cashless, hospitalNetwork, claimSettlementRatio: csr, rating, popular: !!popular, active: true });
const SEED_PLANS = [
  P('p1','health','HealthFirst Insurance','HealthFirst Vital Care',8499,500000,1,['Cashless hospitalisation at 8,500+ hospitals','Pre & post hospitalisation cover (30/60 days)','Day-care procedures covered','Annual health check-up included'],['Pre-existing diseases (36-month waiting period)','Cosmetic surgery','Dental treatment unless due to accident'],['Critical illness rider','Personal accident cover'],true,'8,500+ hospitals',95,4.5,false),
  P('p2','health','SafeGuard Insurance','SafeGuard Health Shield',12999,1000000,1,['Cashless hospitalisation at 9,000+ hospitals','No room-rent limit','Pre & post hospitalisation cover (60/90 days)','Free annual health check-up for family'],['Pre-existing diseases (24-month waiting period)','Cosmetic surgery','Treatment outside India'],['Critical illness rider','OPD cover','Maternity cover'],true,'9,000+ hospitals',96,4.7,true),
  P('p3','health','SafeGuard Insurance','SafeGuard Critical Care',15999,2000000,1,['Cover for 30+ critical illnesses','Lump-sum payout on diagnosis','Cashless hospitalisation','Second-opinion benefit'],['Pre-existing critical illness','Self-inflicted injury','Treatment for alcohol/drug abuse'],['Personal accident cover','Hospital cash benefit'],true,'9,000+ hospitals',96,4.6,false),
  P('p4','family-health','HealthFirst Insurance','HealthFirst Family Plus',18499,1500000,1,['Floater cover for family of 4','Cashless hospitalisation at 8,500+ hospitals','Maternity & newborn cover','Annual health check-ups for all members'],['Pre-existing diseases (36-month waiting period)','Cosmetic surgery','Fertility treatment'],['Critical illness rider','OPD cover','Dental cover'],true,'8,500+ hospitals',95,4.6,false),
  P('p5','family-health','SafeGuard Insurance','SafeGuard Family Health',21999,2500000,1,['Floater cover up to 6 family members','Cashless hospitalisation at 9,000+ hospitals','No room-rent limit','Maternity & newborn cover'],['Pre-existing diseases (24-month waiting period)','Cosmetic surgery','Treatment outside India'],['Critical illness rider','Personal accident cover','OPD cover'],true,'9,000+ hospitals',97,4.8,false),
  P('p6','car','DriveSure Motors','DriveSure Car Protect',9299,750000,1,['Own-damage + third-party cover','Zero-depreciation add-on available','24x7 roadside assistance','Cashless repairs at 5,000+ garages'],['Wear and tear','Driving without a valid licence','Damage due to war or nuclear risk'],['Zero depreciation','Engine protection','Return to invoice'],false,null,93,4.6,true),
  P('p7','car','SafeGuard Insurance','SafeGuard Motor Comprehensive',11499,1000000,1,['Comprehensive own-damage + third-party cover','Zero depreciation included','Cashless repairs at 6,000+ garages','24x7 roadside assistance'],['Wear and tear','Driving under the influence','Consequential damage'],['Engine protection','Consumables cover','Key replacement'],false,null,96,4.7,false),
  P('p8','car','DriveSure Motors','DriveSure Third Party Plus',3499,1500000,1,['Mandatory third-party liability cover','Personal accident cover for owner-driver','Legal liability cover','Affordable statutory cover'],['Own-damage to your car','Theft of the vehicle','Damage due to natural calamities'],['Personal accident add-on','Passenger cover'],false,null,92,4.2,false),
  P('p9','bike','DriveSure Motors','DriveSure Bike Secure',2199,150000,1,['Own-damage + third-party cover','Zero-depreciation option','Cashless repairs at 3,000+ garages','24x7 roadside assistance'],['Wear and tear','Riding without a valid licence','Racing or speed testing'],['Zero depreciation','Engine protection'],false,null,93,4.5,false),
  P('p10','bike','SafeGuard Insurance','SafeGuard Two-Wheeler Plus',2899,200000,1,['Comprehensive bike cover','Zero depreciation included','Personal accident cover','Cashless repairs at 4,000+ garages'],['Wear and tear','Riding under the influence','Damage while used for hire'],['Engine protection','Return to invoice'],false,null,96,4.6,false),
  P('p11','bike','DriveSure Motors','DriveSure Bike Essential',1499,100000,1,['Third-party liability cover','Personal accident cover for owner-driver','Legal liability cover','Budget-friendly statutory cover'],['Own-damage to your bike','Theft of the vehicle','Racing or speed testing'],['Personal accident add-on','Passenger cover'],false,null,92,4.3,false),
  P('p12','life','TrustLife Assurance','TrustLife Term Secure',7200,10000000,20,['High life cover at low premium','Terminal illness benefit','Accidental death benefit','Tax benefits under 80C & 10(10D)'],['Death due to suicide in first year','Death from undisclosed pre-existing illness','Death while engaged in hazardous activity'],['Critical illness rider','Accidental death benefit','Waiver of premium'],false,null,98,4.8,true),
  P('p13','life','TrustLife Assurance','TrustLife Life Protect Plus',12500,20000000,25,['High life cover up to Rs 2 crore','Critical illness cover','Accidental death & disability benefit','Return of premium option'],['Death due to suicide in first year','Death from undisclosed pre-existing illness','Death while engaged in hazardous activity'],['Critical illness rider','Waiver of premium','Income benefit'],false,null,98,4.7,false),
  P('p14','life','SafeGuard Insurance','SafeGuard Term Life',6800,7500000,20,['Affordable term cover','Terminal illness benefit','Accidental death benefit','Tax benefits under 80C & 10(10D)'],['Death due to suicide in first year','Death from undisclosed pre-existing illness','Death while engaged in hazardous activity'],['Critical illness rider','Accidental death benefit'],false,null,97,4.5,false),
  P('p15','travel','TravelSafe Global','TravelSafe World Explorer',1999,2500000,1,['Worldwide trip cover','Medical expenses up to Rs 25 lakh','Trip cancellation & delay cover','Lost baggage & passport assistance'],['Pre-existing medical conditions','Travel to war zones','Adventure sports without add-on'],['Adventure sports cover','Pre-existing disease cover'],false,null,94,4.7,true),
  P('p16','travel','TravelSafe Global','TravelSafe Asia Trip',1299,1000000,1,['Asia-wide trip cover','Medical expenses up to Rs 10 lakh','Trip delay cover','Lost baggage assistance'],['Pre-existing medical conditions','Travel to war zones','Adventure sports'],['Trip cancellation cover','Baggage cover'],false,null,94,4.4,false),
  P('p17','travel','SafeGuard Insurance','SafeGuard Travel Shield',2499,5000000,1,['Worldwide cover up to Rs 50 lakh','Medical & evacuation cover','Trip cancellation cover','Home burglary cover while travelling'],['Pre-existing medical conditions','Travel to war zones','Claims without police report for theft'],['Adventure sports cover','Pre-existing disease cover','Gadget cover'],false,null,96,4.6,false),
  P('p18','business','SafeGuard Insurance','SafeGuard Business Protect',24999,5000000,1,['Property & fire cover','Public liability cover','Business interruption cover','Employee group accident cover'],['War and nuclear risks','Gradual pollution','Wilful negligence'],['Cyber liability cover','Directors & officers cover'],false,null,96,4.5,false),
];
async function seed() {
  const { connectDB, isConnected } = require('./config/db');
  await connectDB();
  if (!isConnected()) { console.log('[seed] No MongoDB — sample data is served from memory; nothing to seed.'); return { providers: SEED_PROVIDERS, plans: SEED_PLANS }; }
  await seedIntoDb();
  await ensureDemoUsers();
  console.log(`[seed] Seeded ${SEED_PROVIDERS.length} providers, ${SEED_PLANS.length} plans`);
  process.exit(0);
}

// Seed only when the database is empty — safe to run on every startup.
// Render's free plan has no Shell / one-off jobs, so the server seeds itself
// on first connect instead of needing a manual `npm run seed`.
async function ensureSeeded() {
  const { isConnected } = require('./config/db');
  if (!isConnected()) return false;
  await ensureDemoUsers();
  const Plan = require('./models/InsurancePlan');
  const count = await Plan.countDocuments({});
  if (count > 0) return false;
  await seedIntoDb();
  console.log(`[seed] Auto-seeded ${SEED_PROVIDERS.length} providers, ${SEED_PLANS.length} plans (database was empty)`);
  return true;
}
// Demo accounts must exist as real Mongo users (ObjectId _id). The old
// in-memory demo users carry UUID ids, and Mongoose rejects a UUID string
// where Policy/Claim/Quotation expect an ObjectId user — "Cast to ObjectId
// failed". Seeding them here gives every demo login a real ObjectId token.
const DEMO_USERS = [
  { name: 'Demo Customer', email: 'demo@insurehub.in', password: 'Demo1234', role: 'customer', phone: '+91 98765 43210' },
  { name: 'Admin User', email: 'admin@insurehub.in', password: 'Admin1234', role: 'admin', phone: '+91 98765 00001' },
  { name: 'Agent User', email: 'agent@insurehub.in', password: 'Agent1234', role: 'agent', phone: '+91 98765 00002' },
];
async function ensureDemoUsers() {
  const User = require('./models/User');
  for (const u of DEMO_USERS) {
    const existing = await User.findOne({ email: u.email });
    if (!existing) await User.create(u); // pre-save hook hashes the password
  }
}
async function seedIntoDb() {
  const Provider = require('./models/InsuranceProvider');
  const Plan = require('./models/InsurancePlan');
  await Provider.deleteMany({}); await Plan.deleteMany({});
  const providers = await Provider.insertMany(SEED_PROVIDERS.map(({id,...p})=>p));
  const byName = Object.fromEntries(providers.map(p=>[p.name, p._id]));
  await Plan.insertMany(SEED_PLANS.map(({id,provider,...p})=>({ ...p, provider: byName[provider] })));
}
if (require.main === module) seed().catch(e=>{ console.error(e); process.exit(1); });
module.exports = { SEED_PROVIDERS, SEED_PLANS, seed, ensureSeeded, ensureDemoUsers, DEMO_USERS };
