import { useState } from 'react'
import { X, Star, Check, ShieldCheck, Hospital, BadgeCheck } from 'lucide-react'
import { providerByName } from '../data/samplePlans'
import { formatINR, formatINRCompact } from '../utils/format'

export default function Modal({ open, onClose, title, children, wide = false }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-900/50 p-4 sm:items-center" onClick={onClose}>
      <div
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h3 className="text-lg font-bold text-brand-navy">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export function PlanDetailsModal({ plan, open, onClose, onBuy }) {
  if (!plan) return null
  const provider = providerByName(plan.provider)
  return (
    <Modal open={open} onClose={onClose} title={plan.name} wide>
      <div className="space-y-5">
        <span className="badge-sample">Sample data — not a live offer</span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-extrabold text-white" style={{ backgroundColor: provider.color }}>
            {provider.initials}
          </span>
          <div>
            <p className="font-semibold text-brand-navy">{plan.provider}</p>
            <p className="flex items-center gap-1 text-sm text-slate-500">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {plan.rating} rating • Claim settlement {plan.claimSettlementRatio}% (sample)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-blue-50 p-3">
            <p className="text-xs font-medium text-slate-500">Premium / year</p>
            <p className="mt-1 text-lg font-extrabold text-blue-700">{formatINR(plan.premium)}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="text-xs font-medium text-slate-500">Coverage</p>
            <p className="mt-1 text-lg font-extrabold text-emerald-700">{formatINRCompact(plan.coverage)}</p>
          </div>
          <div className="rounded-xl bg-slate-100 p-3">
            <p className="text-xs font-medium text-slate-500">Duration</p>
            <p className="mt-1 text-lg font-extrabold text-slate-800">{plan.durationYears} yr{plan.durationYears > 1 ? 's' : ''}</p>
          </div>
        </div>

        {plan.cashless && (
          <p className="flex items-center gap-2 text-sm font-medium text-emerald-700">
            <BadgeCheck className="h-5 w-5" /> Cashless treatment available
          </p>
        )}
        {plan.hospitalNetwork && (
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <Hospital className="h-5 w-5 text-blue-600" /> Hospital network: {plan.hospitalNetwork}
          </p>
        )}

        <div>
          <h4 className="font-bold text-brand-navy">Key benefits</h4>
          <ul className="mt-2 space-y-1.5">
            {plan.benefits.map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> {b}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-brand-navy">Add-ons</h4>
          <div className="mt-2 flex flex-wrap gap-2">
            {plan.addOns.map((a, i) => (
              <span key={i} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{a}</span>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-bold text-brand-navy">Exclusions</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-500">
            {plan.exclusions.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
        <div className="flex gap-3 pt-1">
          <button onClick={() => onBuy && onBuy(plan)} className="btn-primary flex-1">
            <ShieldCheck className="h-4 w-4" /> Buy Now — {formatINR(plan.premium)}/yr
          </button>
          <button onClick={onClose} className="btn-secondary">Close</button>
        </div>
      </div>
    </Modal>
  )
}
