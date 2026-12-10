import { Star, Check, BadgeCheck, Hospital, Flame, Scale } from 'lucide-react'
import { providerByName } from '../data/samplePlans'
import { formatINR, formatINRCompact } from '../utils/format'

export default function PlanCard({ plan, onView, onBuy, onToggleCompare, inCompare = false, compareDisabled = false }) {
  const provider = providerByName(plan.provider)
  return (
    <article className="card relative flex flex-col p-5 transition hover:shadow-cardHover">
      {plan.popular && (
        <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
          <Flame className="h-3 w-3" /> MOST POPULAR
        </span>
      )}
      <div className="flex items-start gap-3 pt-1">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-white" style={{ backgroundColor: provider.color }}>
          {provider.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-400">{plan.provider}</p>
          <h3 className="font-bold leading-snug text-brand-navy">{plan.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {plan.rating} • Claim settlement {plan.claimSettlementRatio}% (sample)
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between rounded-xl bg-slate-50 px-4 py-3">
        <div>
          <p className="text-xs font-medium text-slate-500">Premium</p>
          <p className="text-xl font-extrabold text-blue-700">{formatINR(plan.premium)}<span className="text-xs font-medium text-slate-500"> /yr</span></p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-slate-500">Coverage</p>
          <p className="text-lg font-extrabold text-brand-navy">{formatINRCompact(plan.coverage)}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{plan.durationYears} yr{plan.durationYears > 1 ? 's' : ''} term</span>
        {plan.cashless && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
            <BadgeCheck className="h-3 w-3" /> Cashless
          </span>
        )}
        {plan.hospitalNetwork && (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
            <Hospital className="h-3 w-3" /> {plan.hospitalNetwork}
          </span>
        )}
      </div>

      <ul className="mt-4 flex-1 space-y-1.5">
        {plan.benefits.slice(0, 3).map((b, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {b}
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <span className="badge-sample">Sample data — not a live offer</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={() => onView && onView(plan)} className="btn-secondary !px-3 !py-2 text-xs">View Details</button>
        <button onClick={() => onBuy && onBuy(plan)} className="btn-primary !px-3 !py-2 text-xs">Buy Now</button>
      </div>
      <button
        onClick={() => onToggleCompare && onToggleCompare(plan)}
        disabled={!inCompare && compareDisabled}
        className={`mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
          inCompare
            ? 'border-blue-600 bg-blue-50 text-blue-700'
            : 'border-slate-300 bg-white text-slate-600 hover:border-blue-400 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40'
        }`}
      >
        <Scale className="h-3.5 w-3.5" />
        {inCompare ? 'Added to Compare ✓' : compareDisabled ? 'Compare full (max 3)' : 'Add to Compare'}
      </button>
    </article>
  )
}
