import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import {
  ShieldCheck, HeartPulse, Car, Bike, Plane, Users, Briefcase,
  BadgeCheck, Clock, Headset, IndianRupee, ChevronDown, Star, ArrowRight, Calculator, Check,
} from 'lucide-react'
import CategoryCards from '../components/CategoryCards'
import PlanCard from '../components/PlanCard'
import { PlanDetailsModal } from '../components/Modal'
import { CATEGORIES, SAMPLE_PLANS, PROVIDERS } from '../data/samplePlans'
import { formatINR, formatINRCompact } from '../utils/format'
import { useToast } from '../components/Toast'

const WHY = [
  { icon: ShieldCheck, title: 'Trusted fictional providers', text: 'Compare plans from 5 sample insurers with transparent claim-settlement ratios.' },
  { icon: IndianRupee, title: 'Best-value premiums', text: 'Side-by-side comparison helps you find the right cover at the right price.' },
  { icon: Clock, title: 'Buy in minutes', text: 'A 5-step checkout with instant sample policy download — no paperwork queues.' },
  { icon: Headset, title: 'Claims support', text: 'Track every claim with a live status timeline from filing to settlement.' },
]

const TESTIMONIALS = [
  { name: 'Aarav Sharma', role: 'Health plan customer, Mumbai', text: 'Comparing health plans side by side made the choice obvious. The cashless network and claim-settlement figures were right there on every card.', rating: 5 },
  { name: 'Priya Nair', role: 'Car plan customer, Delhi', text: 'I renewed my car insurance in under ten minutes. The compare table highlighted the cheapest premium and the best coverage instantly.', rating: 5 },
  { name: 'Rohan Mehta', role: 'Term life customer, Bengaluru', text: 'The term-life calculator gave me a realistic premium estimate before I even filled a form. ₹1 Cr cover at a price I could actually afford.', rating: 4 },
]

const FAQS = [
  { q: 'Is InsureHub a real insurance company?', a: 'No. InsureHub is a demo insurance marketplace. All providers, plans, premiums and claim figures are fictional sample data for demonstration — nothing here is a live offer or a real insurance contract.' },
  { q: 'Do I need to create an account to get a quote?', a: 'No. You can get quotes and compare plans without signing in. An account is only needed to buy a policy, track claims and manage renewals in your dashboard.' },
  { q: 'How does the compare feature work?', a: 'Add up to 3 plans to compare. The comparison table highlights the best premium, highest coverage, best claim-settlement ratio and rating in green, and shows which benefits each plan includes.' },
  { q: 'What happens after I buy a plan?', a: 'In this demo, payment runs in Razorpay TEST MODE — no real money moves. A sample policy is created instantly, appears in your dashboard, and you can download a clearly-marked SAMPLE policy PDF.' },
  { q: 'How do I file a claim?', a: 'From your dashboard, open My Claims, fill the claim form and attach supporting documents (file names are stored). You get a claim reference number and can track the status timeline.' },
  { q: 'What are the demo login accounts?', a: 'Customer: demo@insurehub.in / Demo1234. Admin: admin@insurehub.in / Admin1234. Agent: agent@insurehub.in / Agent1234. One-click fill buttons are on the login page.' },
]

function TermLifeCalculator() {
  const [age, setAge] = useState(30)
  const [cover, setCover] = useState(10000000)
  const [years, setYears] = useState(20)
  const [smoker, setSmoker] = useState(false)
  const premium = useMemo(() => {
    const base = (cover / 10000000) * 6500
    const ageFactor = 1 + Math.max(0, age - 25) * 0.045
    const yearFactor = 1 + (years - 20) * 0.012
    return Math.round((base * ageFactor * yearFactor * (smoker ? 1.6 : 1)) / 10) * 10
  }, [age, cover, years, smoker])
  return (
    <div className="card p-6">
      <h3 className="flex items-center gap-2 text-lg font-bold text-brand-navy"><Calculator className="h-5 w-5 text-blue-600" /> Term Life Premium Estimator</h3>
      <p className="mt-1 text-sm text-slate-500">Indicative sample estimate — not a live quote.</p>
      <div className="mt-5 space-y-4">
        <div>
          <div className="flex justify-between text-sm font-medium"><label>Age</label><span className="text-blue-700">{age} years</span></div>
          <input type="range" min="18" max="60" value={age} onChange={(e) => setAge(+e.target.value)} className="w-full accent-blue-600" />
        </div>
        <div>
          <div className="flex justify-between text-sm font-medium"><label>Life cover</label><span className="text-blue-700">{formatINRCompact(cover)}</span></div>
          <input type="range" min="5000000" max="50000000" step="5000000" value={cover} onChange={(e) => setCover(+e.target.value)} className="w-full accent-blue-600" />
        </div>
        <div>
          <div className="flex justify-between text-sm font-medium"><label>Policy term</label><span className="text-blue-700">{years} years</span></div>
          <input type="range" min="10" max="40" step="5" value={years} onChange={(e) => setYears(+e.target.value)} className="w-full accent-blue-600" />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={smoker} onChange={(e) => setSmoker(e.target.checked)} className="h-4 w-4 accent-blue-600" /> I smoke / use tobacco
        </label>
        <div className="rounded-xl bg-blue-50 p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Estimated premium</p>
          <p className="mt-1 text-3xl font-extrabold text-blue-700">{formatINR(premium)}<span className="text-sm font-medium text-slate-500"> / year</span></p>
          <Link to="/quote/life" className="btn-primary mt-3 w-full">Get Exact Quotes</Link>
        </div>
      </div>
    </div>
  )
}

function HealthCalculator() {
  const [age, setAge] = useState(32)
  const [members, setMembers] = useState(2)
  const [cover, setCover] = useState(1000000)
  const premium = useMemo(() => {
    const base = (cover / 1000000) * 7500
    const ageFactor = 1 + Math.max(0, age - 25) * 0.03
    const memberFactor = 1 + (members - 1) * 0.45
    return Math.round((base * ageFactor * memberFactor) / 10) * 10
  }, [age, members, cover])
  return (
    <div className="card p-6">
      <h3 className="flex items-center gap-2 text-lg font-bold text-brand-navy"><HeartPulse className="h-5 w-5 text-rose-500" /> Health Premium Estimator</h3>
      <p className="mt-1 text-sm text-slate-500">Indicative sample estimate — not a live quote.</p>
      <div className="mt-5 space-y-4">
        <div>
          <div className="flex justify-between text-sm font-medium"><label>Your age</label><span className="text-blue-700">{age} years</span></div>
          <input type="range" min="18" max="70" value={age} onChange={(e) => setAge(+e.target.value)} className="w-full accent-rose-500" />
        </div>
        <div>
          <div className="flex justify-between text-sm font-medium"><label>Family members</label><span className="text-blue-700">{members}</span></div>
          <input type="range" min="1" max="6" value={members} onChange={(e) => setMembers(+e.target.value)} className="w-full accent-rose-500" />
        </div>
        <div>
          <div className="flex justify-between text-sm font-medium"><label>Coverage</label><span className="text-blue-700">{formatINRCompact(cover)}</span></div>
          <input type="range" min="500000" max="2500000" step="500000" value={cover} onChange={(e) => setCover(+e.target.value)} className="w-full accent-rose-500" />
        </div>
        <div className="rounded-xl bg-rose-50 p-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Estimated premium</p>
          <p className="mt-1 text-3xl font-extrabold text-rose-600">{formatINR(premium)}<span className="text-sm font-medium text-slate-500"> / year</span></p>
          <Link to="/quote/health" className="btn-primary mt-3 w-full">Get Exact Quotes</Link>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [detailPlan, setDetailPlan] = useState(null)
  const [openFaq, setOpenFaq] = useState(0)
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { category: 'health' } })

  const popular = SAMPLE_PLANS.filter((p) => p.popular)
  const quickQuote = (data) => {
    navigate(`/quote/${data.category}`, { state: { prefill: { fullName: data.name, mobile: data.mobile } } })
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-navy via-[#12294d] to-blue-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-300">
                <BadgeCheck className="h-3.5 w-3.5" /> 5 sample insurers • 18 plans • Compare in minutes
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Protect What <span className="text-sky-400">Matters Most</span>
              </h1>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-300">
                Compare health, car, bike, term life, travel and business insurance from trusted providers — transparent premiums, honest claim-settlement figures, and a checkout that takes minutes.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/compare" className="btn-primary !px-6 !py-3">Compare Plans <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/quote/health" className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10">Get a Free Quote</Link>
              </div>
              <div className="mt-8 grid max-w-md grid-cols-3 gap-4 text-center">
                <div><p className="text-2xl font-extrabold">18</p><p className="text-xs text-slate-400">Sample plans</p></div>
                <div><p className="text-2xl font-extrabold">92–98%</p><p className="text-xs text-slate-400">Claim settlement*</p></div>
                <div><p className="text-2xl font-extrabold">4.2–4.8★</p><p className="text-xs text-slate-400">Customer ratings*</p></div>
              </div>
              <p className="mt-3 text-[11px] text-slate-400">* Sample data for demo purposes — not live offers.</p>
            </div>

            {/* Quick quote card */}
            <div className="card !bg-white p-6 text-slate-800 sm:p-7">
              <h2 className="text-xl font-bold text-brand-navy">Get an instant quote</h2>
              <p className="mt-1 text-sm text-slate-500">Fill in a few details — it takes less than a minute.</p>
              <form onSubmit={handleSubmit(quickQuote)} className="mt-5 space-y-4">
                <div>
                  <label className="label">Insurance category</label>
                  <select className="input" {...register('category')}>
                    {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Your name</label>
                  <input className="input" placeholder="Full name" {...register('name', { required: 'Name is required' })} />
                  {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="label">Mobile number</label>
                  <input className="input" placeholder="10-digit mobile number" {...register('mobile', { required: 'Mobile is required', pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit mobile number' } })} />
                  {errors.mobile && <p className="mt-1 text-xs font-medium text-red-600">{errors.mobile.message}</p>}
                </div>
                <button type="submit" className="btn-primary w-full !py-3">View Quotes →</button>
                <p className="text-center text-xs text-slate-400">No spam. Your details stay on this device in demo mode.</p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="section-title text-center">What do you want to insure?</h2>
        <p className="section-sub text-center">Choose a category to get personalised quotes in seconds.</p>
        <div className="mt-8"><CategoryCards categories={CATEGORIES} /></div>
      </section>

      {/* Why choose */}
      <section className="bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="section-title text-center">Why Choose InsureHub</h2>
          <p className="section-sub text-center">Insurance shopping, without the fine-print surprises.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w) => (
              <div key={w.title} className="card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><w.icon className="h-6 w-6" /></span>
                <h3 className="mt-4 font-bold text-brand-navy">{w.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular plans */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="section-title">Popular Plans</h2>
            <p className="section-sub">Most-chosen sample plans across categories.</p>
          </div>
          <Link to="/plans" className="btn-secondary">View All Plans <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-8 grid gap-5 pt-3 md:grid-cols-2 lg:grid-cols-4">
          {popular.map((p) => (
            <PlanCard key={p.id} plan={p} onView={setDetailPlan} onBuy={(plan) => navigate(`/purchase/${plan.id}`)} />
          ))}
        </div>
      </section>

      {/* Compare providers */}
      <section className="bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="section-title text-center">Compare Providers</h2>
          <p className="section-sub text-center">Sample claim-settlement ratios and ratings for every provider on InsureHub.</p>
          <div className="card mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left">
                  <th className="px-5 py-3.5 font-semibold text-slate-500">Provider</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-500">Plans</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-500">Claim Settlement*</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-500">Avg. Rating*</th>
                  <th className="px-5 py-3.5 font-semibold text-slate-500">Starting Premium</th>
                </tr>
              </thead>
              <tbody>
                {PROVIDERS.map((prov) => {
                  const plans = SAMPLE_PLANS.filter((p) => p.provider === prov.name)
                  const avgCsr = Math.round(plans.reduce((s, p) => s + p.claimSettlementRatio, 0) / plans.length)
                  const avgRating = (plans.reduce((s, p) => s + p.rating, 0) / plans.length).toFixed(1)
                  const minPremium = Math.min(...plans.map((p) => p.premium))
                  return (
                    <tr key={prov.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-5 py-4">
                        <span className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-extrabold text-white" style={{ backgroundColor: prov.color }}>{prov.initials}</span>
                          <span><span className="block font-bold text-brand-navy">{prov.name}</span><span className="text-xs text-slate-400">{prov.tagline}</span></span>
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{plans.length} plans</td>
                      <td className="px-5 py-4 font-bold text-emerald-600">{avgCsr}%</td>
                      <td className="px-5 py-4"><span className="inline-flex items-center gap-1 font-semibold text-slate-700"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{avgRating}</span></td>
                      <td className="px-5 py-4 font-bold text-brand-navy">{formatINR(minPremium)}/yr</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="px-5 py-3 text-xs text-slate-400">* Sample data — not live offers or verified insurer statistics.</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="section-title text-center">How It Works</h2>
        <p className="section-sub text-center">Three simple steps between you and the right cover.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            { n: '1', icon: Calculator, title: 'Tell us what you need', text: 'Answer a few quick questions about yourself, your vehicle or your trip.' },
            { n: '2', icon: ShieldCheck, title: 'Compare plans side by side', text: 'See premiums, coverage, benefits and claim-settlement ratios in one table.' },
            { n: '3', icon: BadgeCheck, title: 'Buy & get your policy', text: 'Complete the 5-step checkout and download your sample policy instantly.' },
          ].map((s) => (
            <div key={s.n} className="relative rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card">
              <span className="absolute -top-4 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-brand-navy text-sm font-extrabold text-white">{s.n}</span>
              <span className="mx-auto mt-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><s.icon className="h-7 w-7" /></span>
              <h3 className="mt-4 font-bold text-brand-navy">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Calculators */}
      <section className="bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="section-title text-center">Premium Calculators</h2>
          <p className="section-sub text-center">Get a quick indicative estimate before you request full quotes.</p>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <TermLifeCalculator />
            <HealthCalculator />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="section-title text-center">What Our Customers Say</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="card p-6">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < t.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} />
                ))}
              </div>
              <blockquote className="mt-3 text-sm leading-relaxed text-slate-600">“{t.text}”</blockquote>
              <figcaption className="mt-4">
                <p className="font-bold text-brand-navy">{t.name}</p>
                <p className="text-xs text-slate-400">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="section-title text-center">Frequently Asked Questions</h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((f, i) => (
              <div key={i} className="card overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
                  <span className="font-semibold text-brand-navy">{f.q}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <p className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">{f.a}</p>}
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-slate-500">
            Need more help? <Link to="/help" className="font-semibold text-blue-700 hover:underline">Browse all 24 questions on the Help page →</Link> or ask InsureBot (bottom-right).
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-brand-navy to-blue-700 px-8 py-12 text-center text-white">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to protect what matters most?</h2>
          <p className="mx-auto mt-2 max-w-xl text-slate-300">Compare 18 sample plans in minutes and find the cover that fits your life and budget.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/compare" className="btn-primary !bg-white !px-6 !py-3 !text-brand-navy hover:!bg-slate-100">Compare Plans</Link>
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">Talk to Us</Link>
          </div>
        </div>
      </section>

      <PlanDetailsModal plan={detailPlan} open={!!detailPlan} onClose={() => setDetailPlan(null)} onBuy={(p) => navigate(`/purchase/${p.id}`)} />
    </div>
  )
}
