import { Link } from 'react-router-dom'
import { HeartPulse, Car, Bike, ShieldCheck, Plane, Users, Briefcase, ArrowRight } from 'lucide-react'

const ICONS = {
  health: HeartPulse,
  car: Car,
  bike: Bike,
  life: ShieldCheck,
  travel: Plane,
  'family-health': Users,
  business: Briefcase,
}

const GRADIENTS = {
  health: 'from-rose-500 to-red-400',
  car: 'from-blue-600 to-sky-400',
  bike: 'from-amber-500 to-orange-400',
  life: 'from-indigo-600 to-violet-400',
  travel: 'from-teal-500 to-emerald-400',
  'family-health': 'from-pink-500 to-rose-400',
  business: 'from-slate-700 to-slate-500',
}

export default function CategoryCards({ categories, compact = false }) {
  return (
    <div className={`grid gap-4 ${compact ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
      {categories.map((cat) => {
        const Icon = ICONS[cat.id] || ShieldCheck
        return (
          <Link
            key={cat.id}
            to={`/quote/${cat.id}`}
            className="card group p-5 transition hover:-translate-y-1 hover:shadow-cardHover"
          >
            <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-white ${GRADIENTS[cat.id] || 'from-blue-600 to-sky-400'}`}>
              <Icon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-bold text-brand-navy">{cat.label}</h3>
            {!compact && <p className="mt-1 text-sm leading-relaxed text-slate-500">{cat.description}</p>}
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
              Get Quote <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        )
      })}
    </div>
  )
}
