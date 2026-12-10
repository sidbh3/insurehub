import { Check, X, Star, Trash2 } from 'lucide-react'
import { providerByName } from '../data/samplePlans'
import { formatINR, formatINRCompact } from '../utils/format'

const ROWS = [
  { label: 'Provider', get: (p) => p.provider },
  { label: 'Premium / year', get: (p) => formatINR(p.premium), highlight: 'min' },
  { label: 'Coverage', get: (p) => formatINRCompact(p.coverage), highlight: 'max' },
  { label: 'Duration', get: (p) => `${p.durationYears} year${p.durationYears > 1 ? 's' : ''}` },
  { label: 'Claim settlement', get: (p) => `${p.claimSettlementRatio}% (sample)`, highlight: 'max' },
  { label: 'Rating', get: (p) => `${p.rating} / 5`, highlight: 'max' },
  { label: 'Cashless', get: (p) => (p.cashless ? 'Yes' : 'No') },
  { label: 'Hospital network', get: (p) => p.hospitalNetwork || '—' },
]

export default function CompareTable({ plans, onRemove, onBuy }) {
  if (!plans.length) return null
  const allBenefits = [...new Set(plans.flatMap((p) => p.benefits))]
  const allAddOns = [...new Set(plans.flatMap((p) => p.addOns))]

  const bestValue = (row) => {
    const vals = plans.map((p) => (row.label === 'Premium / year' ? p.premium : row.label === 'Coverage' ? p.coverage : row.label === 'Claim settlement' ? p.claimSettlementRatio : p.rating))
    return row.highlight === 'min' ? Math.min(...vals) : Math.max(...vals)
  }

  return (
    <div className="card overflow-x-auto">
      <div className="border-b border-slate-200 px-5 py-3">
        <span className="badge-sample">Sample data — not a live offer</span>
      </div>
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="w-40 p-4 text-left align-bottom font-semibold text-slate-500">Feature</th>
            {plans.map((p) => {
              const provider = providerByName(p.provider)
              return (
                <th key={p.id} className="min-w-[180px] p-4 text-left align-top">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white" style={{ backgroundColor: provider.color }}>
                        {provider.initials}
                      </span>
                      <span className="font-bold text-brand-navy">{p.name}</span>
                    </div>
                    <button onClick={() => onRemove && onRemove(p.id)} className="text-slate-400 hover:text-red-500" aria-label={`Remove ${p.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => {
            const best = bestValue(row)
            return (
              <tr key={row.label} className="border-t border-slate-100">
                <td className="p-4 font-medium text-slate-500">{row.label}</td>
                {plans.map((p) => {
                  const raw = row.label === 'Premium / year' ? p.premium : row.label === 'Coverage' ? p.coverage : row.label === 'Claim settlement' ? p.claimSettlementRatio : row.label === 'Rating' ? p.rating : null
                  const isBest = row.highlight && raw !== null && raw === best
                  return (
                    <td key={p.id} className={`p-4 ${isBest ? 'bg-emerald-50 font-bold text-emerald-700' : 'text-slate-700'}`}>
                      {row.get(p)} {isBest && <span className="ml-1 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">BEST</span>}
                    </td>
                  )
                })}
              </tr>
            )
          })}
          <tr className="border-t border-slate-100">
            <td className="p-4 align-top font-medium text-slate-500">Benefits</td>
            {plans.map((p) => (
              <td key={p.id} className="p-4 align-top">
                <ul className="space-y-1.5">
                  {allBenefits.map((b) => (
                    <li key={b} className="flex items-start gap-1.5 text-xs text-slate-600">
                      {p.benefits.includes(b) ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" />}
                      <span className={p.benefits.includes(b) ? '' : 'text-slate-400 line-through'}>{b}</span>
                    </li>
                  ))}
                </ul>
              </td>
            ))}
          </tr>
          <tr className="border-t border-slate-100">
            <td className="p-4 align-top font-medium text-slate-500">Add-ons</td>
            {plans.map((p) => (
              <td key={p.id} className="p-4 align-top">
                <ul className="space-y-1.5">
                  {allAddOns.map((a) => (
                    <li key={a} className="flex items-start gap-1.5 text-xs text-slate-600">
                      {p.addOns.includes(a) ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" /> : <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300" />}
                      <span className={p.addOns.includes(a) ? '' : 'text-slate-400 line-through'}>{a}</span>
                    </li>
                  ))}
                </ul>
              </td>
            ))}
          </tr>
          <tr className="border-t border-slate-100">
            <td className="p-4" />
            {plans.map((p) => (
              <td key={p.id} className="p-4">
                <button onClick={() => onBuy && onBuy(p)} className="btn-primary w-full !py-2 text-xs">Buy {p.name.split(' ').slice(-1)[0]} — {formatINR(p.premium)}/yr</button>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="flex items-center gap-1 px-5 py-3 text-xs text-slate-400">
        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Green cells mark the best value in that row. All figures are fictional sample data.
      </p>
    </div>
  )
}
