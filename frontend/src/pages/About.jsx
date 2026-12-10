import { ShieldCheck, Target, Eye, HeartHandshake, BadgeCheck, Users, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function About() {
  return (
    <div>
      <section className="bg-gradient-to-br from-brand-navy to-blue-900 px-4 py-16 text-center text-white sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">About InsureHub</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-300">
          Insurance shopping should be simple, transparent and honest. InsureHub brings every plan side by side — so you can choose with confidence, not confusion.
        </p>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Target className="h-6 w-6" /></span>
            <h2 className="mt-4 text-lg font-bold text-brand-navy">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">To make insurance understandable for every Indian family — clear premiums, honest claim-settlement figures and no hidden fine print.</p>
          </div>
          <div className="card p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Eye className="h-6 w-6" /></span>
            <h2 className="mt-4 text-lg font-bold text-brand-navy">Our Vision</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">A future where buying the right insurance takes minutes, not weeks — and where every claim is tracked transparently from filing to settlement.</p>
          </div>
          <div className="card p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><HeartHandshake className="h-6 w-6" /></span>
            <h2 className="mt-4 text-lg font-bold text-brand-navy">Our Values</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">Transparency first, customers before commissions, and honest numbers — even when the numbers are sample data in a demo.</p>
          </div>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="card p-7">
            <h2 className="text-xl font-bold text-brand-navy">What we do</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              InsureHub is a demo insurance marketplace. We list sample health, motor, term life, travel, family-health and business plans from five fictional providers — SafeGuard Insurance, TrustLife Assurance, HealthFirst Insurance, DriveSure Motors and TravelSafe Global — and let you compare them on premium, coverage, benefits, add-ons and claim-settlement ratios.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Customers can get quotes, buy a sample policy through a test-mode checkout, download a clearly-marked sample policy document, file and track claims, and manage renewals. Admins manage plans, customers, quotations, policies, claims and agents; agents work assigned leads and track conversions.
            </p>
            <ul className="mt-4 space-y-2">
              {['18 sample plans across 7 categories', 'Side-by-side comparison of up to 3 plans', 'Test-mode checkout — no real money moves', 'Claim tracking with a live status timeline'].map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm text-slate-600"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {[
              { icon: Users, value: '5', label: 'Sample providers' },
              { icon: ShieldCheck, value: '18', label: 'Sample plans' },
              { icon: TrendingUp, value: '92–98%', label: 'Sample claim settlement*' },
              { icon: HeartHandshake, value: '100%', label: 'Transparent demo' },
            ].map((s) => (
              <div key={s.label} className="card flex flex-col items-center justify-center p-6 text-center">
                <s.icon className="h-7 w-7 text-blue-600" />
                <p className="mt-3 text-3xl font-extrabold text-brand-navy">{s.value}</p>
                <p className="text-sm text-slate-500">{s.label}</p>
              </div>
            ))}
            <p className="text-xs text-slate-400 sm:col-span-2">* Sample figures for demonstration only — not verified insurer statistics or live offers.</p>
          </div>
        </div>

        <div className="mt-12 rounded-3xl bg-gradient-to-r from-brand-navy to-blue-700 px-8 py-10 text-center text-white">
          <h2 className="text-2xl font-extrabold">Ready to explore?</h2>
          <p className="mx-auto mt-2 max-w-lg text-slate-300">Compare sample plans or get a quote in under a minute.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/compare" className="btn-primary !bg-white !text-brand-navy hover:!bg-slate-100">Compare Plans</Link>
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Contact Us</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
