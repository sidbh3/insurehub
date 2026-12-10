import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { SlidersHorizontal, X, Scale } from 'lucide-react'
import PlanCard from '../components/PlanCard'
import CompareTable from '../components/CompareTable'
import { PlanDetailsModal } from '../components/Modal'
import { PlanListSkeleton } from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import { fetchPlans, setFilters, resetFilters, toggleCompare, clearCompare } from '../store/slices/plansSlice'
import { CATEGORIES, PROVIDERS, categoryById } from '../data/samplePlans'
import { formatINR } from '../utils/format'
import { useToast } from '../components/Toast'

export default function Compare() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { toast } = useToast()
  const { plans, status, filters, compareIds } = useSelector((s) => s.plans)

  const [detailPlan, setDetailPlan] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [sort, setSort] = useState('recommended')
  const categoryParam = params.get('category') || 'All'

  useEffect(() => {
    dispatch(fetchPlans())
  }, [dispatch])

  useEffect(() => {
    if (categoryParam !== filters.category) dispatch(setFilters({ category: categoryParam }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryParam])

  const filtered = useMemo(() => {
    let list = plans.filter((p) => {
      if (filters.category !== 'All' && p.category !== filters.category) return false
      if (p.premium < filters.minPremium || p.premium > filters.maxPremium) return false
      if (filters.coverage > 0 && p.coverage < filters.coverage) return false
      if (filters.provider !== 'All' && p.provider !== filters.provider) return false
      if (filters.duration !== 'All' && String(p.durationYears) !== filters.duration) return false
      return true
    })
    if (sort === 'premium-low') list = [...list].sort((a, b) => a.premium - b.premium)
    if (sort === 'premium-high') list = [...list].sort((a, b) => b.premium - a.premium)
    if (sort === 'coverage') list = [...list].sort((a, b) => b.coverage - a.coverage)
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating)
    if (sort === 'csr') list = [...list].sort((a, b) => b.claimSettlementRatio - a.claimSettlementRatio)
    return list
  }, [plans, filters, sort])

  const comparePlans = plans.filter((p) => compareIds.includes(p.id))
  const loading = status === 'loading'

  const handleToggleCompare = (plan) => {
    if (!compareIds.includes(plan.id) && compareIds.length >= 3) {
      toast('You can compare up to 3 plans at a time.', 'info')
      return
    }
    dispatch(toggleCompare(plan.id))
  }

  const setCategory = (c) => {
    if (c === 'All') params.delete('category')
    else params.set('category', c)
    setParams(params)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy">
            {filters.category === 'All' ? 'Compare Insurance Plans' : `${categoryById(filters.category).label} Plans`}
          </h1>
          <p className="mt-1 text-slate-500">
            {filtered.length} sample plan{filtered.length !== 1 ? 's' : ''} found. <span className="badge-sample ml-1">Sample data — not a live offer</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="input !w-auto">
            <option value="recommended">Recommended</option>
            <option value="premium-low">Premium: Low to High</option>
            <option value="premium-high">Premium: High to Low</option>
            <option value="coverage">Highest Coverage</option>
            <option value="rating">Highest Rating</option>
            <option value="csr">Best Claim Settlement</option>
          </select>
        </div>
      </div>

      {/* Category chips */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button onClick={() => setCategory('All')} className={`rounded-full px-4 py-2 text-sm font-semibold ${filters.category === 'All' ? 'bg-brand-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>All Plans</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => setCategory(c.id)} className={`rounded-full px-4 py-2 text-sm font-semibold ${filters.category === c.id ? 'bg-brand-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{c.short}</button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Filters */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="card sticky top-24 p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-brand-navy">Filters</h2>
              <button onClick={() => { dispatch(resetFilters()); setParams({}) }} className="text-xs font-semibold text-blue-600 hover:underline">Reset all</button>
            </div>
            <div className="mt-5 space-y-5">
              <div>
                <label className="label">Premium / year</label>
                <div className="flex items-center gap-2">
                  <input type="number" min="0" value={filters.minPremium} onChange={(e) => dispatch(setFilters({ minPremium: +e.target.value || 0 }))} className="input !px-2 !py-2 text-xs" placeholder="Min" />
                  <span className="text-slate-400">–</span>
                  <input type="number" min="0" value={filters.maxPremium} onChange={(e) => dispatch(setFilters({ maxPremium: +e.target.value || 0 }))} className="input !px-2 !py-2 text-xs" placeholder="Max" />
                </div>
                <input type="range" min="0" max="30000" step="500" value={filters.maxPremium} onChange={(e) => dispatch(setFilters({ maxPremium: +e.target.value }))} className="mt-3 w-full accent-blue-600" />
                <p className="text-xs text-slate-500">Up to {formatINR(filters.maxPremium)} / year</p>
              </div>
              <div>
                <label className="label">Minimum coverage</label>
                <select value={filters.coverage} onChange={(e) => dispatch(setFilters({ coverage: +e.target.value }))} className="input">
                  <option value="0">Any coverage</option>
                  <option value="500000">₹5 Lakh+</option>
                  <option value="1000000">₹10 Lakh+</option>
                  <option value="2500000">₹25 Lakh+</option>
                  <option value="10000000">₹1 Crore+</option>
                </select>
              </div>
              <div>
                <label className="label">Provider</label>
                <select value={filters.provider} onChange={(e) => dispatch(setFilters({ provider: e.target.value }))} className="input">
                  <option>All</option>
                  {PROVIDERS.map((p) => <option key={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Duration</label>
                <select value={filters.duration} onChange={(e) => dispatch(setFilters({ duration: e.target.value }))} className="input">
                  <option value="All">Any duration</option>
                  <option value="1">1 year</option>
                  <option value="20">20 years</option>
                  <option value="25">25 years</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div>
          {loading ? (
            <PlanListSkeleton />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No plans match your filters"
              description="Try widening the premium range or clearing the provider and coverage filters."
              action={<button onClick={() => { dispatch(resetFilters()); setParams({}) }} className="btn-primary">Clear Filters</button>}
            />
          ) : (
            <div className="grid gap-5 pt-3 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <PlanCard
                  key={p.id}
                  plan={p}
                  onView={setDetailPlan}
                  onBuy={(plan) => navigate(`/purchase/${plan.id}`)}
                  onToggleCompare={handleToggleCompare}
                  inCompare={compareIds.includes(p.id)}
                  compareDisabled={compareIds.length >= 3}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Compare tray + table */}
      {comparePlans.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-brand-navy">
              <Scale className="h-5 w-5 text-blue-600" /> Compare Plans ({comparePlans.length}/3)
            </h2>
            <button onClick={() => dispatch(clearCompare())} className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline">
              <X className="h-4 w-4" /> Clear all
            </button>
          </div>
          <div className="mt-4">
            <CompareTable
              plans={comparePlans}
              onRemove={(id) => dispatch(toggleCompare(id))}
              onBuy={(p) => navigate(`/purchase/${p.id}`)}
            />
          </div>
        </section>
      )}

      <PlanDetailsModal plan={detailPlan} open={!!detailPlan} onClose={() => setDetailPlan(null)} onBuy={(p) => navigate(`/purchase/${p.id}`)} />
    </div>
  )
}
