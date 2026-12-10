import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import {
  LayoutDashboard, Users, ShieldCheck, FileText, ClipboardList, UserCog, Plus, Pencil, Trash2, X, Search,
} from 'lucide-react'
import { MonthlySalesChart, CategoryPieChart, ClaimsTrendChart } from '../components/Charts'
import Modal from '../components/Modal'
import EmptyState from '../components/EmptyState'
import { TableSkeleton } from '../components/Skeleton'
import { formatINR, formatINRCompact, formatDate } from '../utils/format'
import { apiClient } from '../services/api'
import { addPlan, updatePlan, removePlan } from '../store/slices/plansSlice'
import { updateClaim } from '../store/slices/claimsSlice'
import { updateQuotation } from '../store/slices/quoteSlice'
import { PROVIDERS, SAMPLE_LEADS, CATEGORIES, categoryById } from '../data/samplePlans'
import { genId } from '../utils/auth'
import { useToast } from '../components/Toast'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'providers', label: 'Providers', icon: ShieldCheck },
  { id: 'plans', label: 'Plans', icon: FileText },
  { id: 'quotations', label: 'Quotations', icon: ClipboardList },
  { id: 'policies', label: 'Policies', icon: ShieldCheck },
  { id: 'claims', label: 'Claims', icon: FileText },
  { id: 'agents', label: 'Agents', icon: UserCog },
]

const MONTHLY_SALES = [
  { month: 'Jul', premium: 420000, policies: 48 },
  { month: 'Aug', premium: 510000, policies: 57 },
  { month: 'Sep', premium: 465000, policies: 52 },
  { month: 'Oct', premium: 620000, policies: 69 },
  { month: 'Nov', premium: 710000, policies: 78 },
  { month: 'Dec', premium: 845000, policies: 93 },
]

const CLAIMS_TREND = [
  { month: 'Jul', filed: 12, settled: 10 },
  { month: 'Aug', filed: 15, settled: 13 },
  { month: 'Sep', filed: 11, settled: 11 },
  { month: 'Oct', filed: 18, settled: 15 },
  { month: 'Nov', filed: 21, settled: 19 },
  { month: 'Dec', filed: 17, settled: 16 },
]

const SAMPLE_CUSTOMERS = [
  { id: 'c1', name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '+91 98765 43210', city: 'Mumbai', policies: 2, joined: '2026-08-14' },
  { id: 'c2', name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+91 98111 22334', city: 'Delhi', policies: 1, joined: '2026-09-02' },
  { id: 'c3', name: 'Rohan Mehta', email: 'rohan.mehta@example.com', phone: '+91 99887 76655', city: 'Bengaluru', policies: 3, joined: '2026-07-21' },
  { id: 'c4', name: 'Sneha Iyer', email: 'sneha.iyer@example.com', phone: '+91 90000 11223', city: 'Chennai', policies: 1, joined: '2026-10-05' },
  { id: 'c5', name: 'Demo User', email: 'demo@insurehub.in', phone: '+91 98765 00000', city: 'Noida', policies: 3, joined: '2026-12-01' },
]

const SAMPLE_AGENTS = [
  { id: 'a1', name: 'Agent User', email: 'agent@insurehub.in', phone: '+91 98765 00002', leads: 5, conversions: 1, status: 'Active' },
  { id: 'a2', name: 'Kavya Reddy', email: 'kavya.reddy@example.com', phone: '+91 91234 00011', leads: 8, conversions: 3, status: 'Active' },
  { id: 'a3', name: 'Arjun Patel', email: 'arjun.patel@example.com', phone: '+91 90000 33445', leads: 4, conversions: 0, status: 'Inactive' },
]

export default function AdminDashboard() {
  const dispatch = useDispatch()
  const { toast } = useToast()
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const plans = useSelector((s) => s.plans.plans)
  const policies = useSelector((s) => s.policies.list)
  const claims = useSelector((s) => s.claims.list)
  const quotations = useSelector((s) => s.quote.saved)

  const [customers, setCustomers] = useState(SAMPLE_CUSTOMERS)
  const [agents, setAgents] = useState(SAMPLE_AGENTS)
  const [leads, setLeads] = useState(SAMPLE_LEADS)
  const [planModal, setPlanModal] = useState(null) // null | {mode:'create'} | {mode:'edit', plan}
  const [agentModal, setAgentModal] = useState(false)
  const [quoteFilter, setQuoteFilter] = useState('All')

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600)
    apiClient.getLeads().then((data) => { if (Array.isArray(data) && data.length) setLeads(data) })
    return () => clearTimeout(t)
  }, [])

  const stats = useMemo(() => {
    const totalPremium = policies.reduce((s, p) => s + (p.premium || 0), 0)
    const pendingClaims = claims.filter((c) => !['Approved', 'Settled', 'Rejected'].includes(c.status)).length
    return {
      customers: customers.length,
      policies: policies.length,
      totalPremium,
      pendingClaims,
      quotations: quotations.length,
      conversion: quotations.length ? Math.round((quotations.filter((q) => q.status === 'Converted').length / quotations.length) * 100) : 0,
    }
  }, [customers, policies, claims, quotations])

  const pieData = useMemo(() => {
    const counts = {}
    plans.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name: categoryById(name)?.short || name, value }))
  }, [plans])

  const filteredQuotations = quotations.filter((q) => quoteFilter === 'All' || q.category === quoteFilter)
  const filteredCustomers = customers.filter((c) =>
    !search || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Sales, customers, plans, quotations, policies, claims and agents — sample data when the API is unavailable.</p>
        </div>
        <span className="badge-sample">Admin role • Sample data</span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="card h-fit p-3 lg:sticky lg:top-24">
          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${tab === t.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  { label: 'Total Customers', value: stats.customers },
                  { label: 'Active Policies', value: stats.policies },
                  { label: 'Premium Collected (sample)', value: formatINR(stats.totalPremium) },
                  { label: 'Pending Claims', value: stats.pendingClaims },
                ].map((s) => (
                  <div key={s.label} className="card p-5">
                    <p className="text-2xl font-extrabold text-brand-navy">{s.value}</p>
                    <p className="text-sm font-medium text-slate-500">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-5">
                  <h2 className="font-bold text-brand-navy">Monthly Sales (sample)</h2>
                  <div className="mt-3"><MonthlySalesChart data={MONTHLY_SALES} /></div>
                </div>
                <div className="card p-5">
                  <h2 className="font-bold text-brand-navy">Plans by Category</h2>
                  <div className="mt-3"><CategoryPieChart data={pieData} /></div>
                </div>
              </div>
              <div className="card p-5">
                <h2 className="font-bold text-brand-navy">Claims Trend (sample)</h2>
                <div className="mt-3"><ClaimsTrendChart data={CLAIMS_TREND} /></div>
              </div>
            </div>
          )}

          {tab === 'customers' && (
            <div className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <h2 className="font-bold text-brand-navy">Customers ({filteredCustomers.length})</h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers…" className="input !w-64 !pl-9" />
                </div>
              </div>
              {loading ? <div className="p-5"><TableSkeleton /></div> : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead><tr className="border-b bg-slate-50 text-left text-slate-500"><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">City</th><th className="px-5 py-3">Policies</th><th className="px-5 py-3">Joined</th></tr></thead>
                    <tbody>
                      {filteredCustomers.map((c) => (
                        <tr key={c.id} className="border-b border-slate-100 last:border-0">
                          <td className="px-5 py-3.5 font-semibold text-slate-800">{c.name}</td>
                          <td className="px-5 py-3.5 text-slate-600">{c.email}<br /><span className="text-xs text-slate-400">{c.phone}</span></td>
                          <td className="px-5 py-3.5 text-slate-600">{c.city}</td>
                          <td className="px-5 py-3.5 font-bold">{c.policies}</td>
                          <td className="px-5 py-3.5 text-slate-600">{formatDate(c.joined)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'providers' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {PROVIDERS.map((p) => {
                const count = plans.filter((x) => x.provider === p.name).length
                return (
                  <div key={p.id} className="card flex items-start gap-4 p-5">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-white" style={{ backgroundColor: p.color }}>{p.initials}</span>
                    <div>
                      <p className="font-bold text-brand-navy">{p.name}</p>
                      <p className="text-sm text-slate-500">{p.tagline}</p>
                      <p className="mt-1 text-xs font-semibold text-slate-400">{count} plan(s) listed • Sample provider</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {tab === 'plans' && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-brand-navy">Plans ({plans.length})</h2>
                <button onClick={() => setPlanModal({ mode: 'create' })} className="btn-primary !py-2 text-xs"><Plus className="h-4 w-4" /> Add Plan</button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {plans.map((p) => (
                  <div key={p.id} className="card flex items-start justify-between gap-3 p-5">
                    <div>
                      <p className="font-bold text-brand-navy">{p.name}</p>
                      <p className="text-sm text-slate-500">{p.provider} • {categoryById(p.category)?.label}</p>
                      <p className="mt-1 text-sm"><span className="font-bold text-blue-700">{formatINR(p.premium)}/yr</span> • Cover {formatINRCompact(p.coverage)} • {p.durationYears} yr{p.durationYears > 1 ? 's' : ''}</p>
                      <span className="badge-sample mt-2">Sample data</span>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button onClick={() => setPlanModal({ mode: 'edit', plan: p })} className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-blue-400 hover:text-blue-600" aria-label="Edit plan"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => { dispatch(removePlan(p.id)); apiClient.post('/plans/delete', { id: p.id }); toast(`Plan "${p.name}" deactivated (demo).`, 'info') }} className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-red-400 hover:text-red-500" aria-label="Deactivate plan"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'quotations' && (
            <div className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                <h2 className="font-bold text-brand-navy">Quotations ({filteredQuotations.length}) — conversion {stats.conversion}%</h2>
                <select value={quoteFilter} onChange={(e) => setQuoteFilter(e.target.value)} className="input !w-auto">
                  <option value="All">All categories</option>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
              {filteredQuotations.length === 0 ? (
                <div className="p-5"><EmptyState title="No quotations in this category" description="Try a different category filter." icon="inbox" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-sm">
                    <thead><tr className="border-b bg-slate-50 text-left text-slate-500"><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Plan / Cover</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Assign agent</th></tr></thead>
                    <tbody>
                      {filteredQuotations.map((q) => (
                        <tr key={q.id} className="border-b border-slate-100 last:border-0">
                          <td className="px-5 py-3.5 font-semibold text-slate-800">{q.name}<br /><span className="text-xs font-normal text-slate-400">{q.mobile} • {q.city}</span></td>
                          <td className="px-5 py-3.5 text-slate-600">{categoryById(q.category)?.label || q.category}</td>
                          <td className="px-5 py-3.5 text-slate-600">{q.planName || '—'}<br /><span className="text-xs text-slate-400">{q.coverage ? formatINRCompact(q.coverage) : ''}</span></td>
                          <td className="px-5 py-3.5 text-slate-600">{formatDate(q.createdAt)}</td>
                          <td className="px-5 py-3.5">
                            <select
                              value={q.status}
                              onChange={(e) => { dispatch(updateQuotation({ id: q.id, status: e.target.value })); toast(`Quotation marked ${e.target.value}.`) }}
                              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                            >
                              <option>Pending</option><option>Contacted</option><option>Converted</option><option>Not Interested</option>
                            </select>
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              value={q.assignedAgent || ''}
                              onChange={(e) => { dispatch(updateQuotation({ id: q.id, assignedAgent: e.target.value })); toast(e.target.value ? `Assigned to ${e.target.value}.` : 'Agent unassigned.', 'info') }}
                              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                            >
                              <option value="">Unassigned</option>
                              {agents.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'policies' && (
            <div className="card overflow-hidden">
              <h2 className="border-b border-slate-200 px-5 py-4 font-bold text-brand-navy">Policies ({policies.length})</h2>
              {policies.length === 0 ? (
                <div className="p-5"><EmptyState title="No policies yet" description="Policies purchased through checkout appear here." icon="inbox" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead><tr className="border-b bg-slate-50 text-left text-slate-500"><th className="px-5 py-3">Policy No</th><th className="px-5 py-3">Plan</th><th className="px-5 py-3">Premium</th><th className="px-5 py-3">Validity</th><th className="px-5 py-3">Status</th></tr></thead>
                    <tbody>
                      {policies.map((p) => (
                        <tr key={p.id} className="border-b border-slate-100 last:border-0">
                          <td className="px-5 py-3.5 font-semibold">{p.policyNo}</td>
                          <td className="px-5 py-3.5 text-slate-600">{p.planName}<br /><span className="text-xs text-slate-400">{p.provider}</span></td>
                          <td className="px-5 py-3.5 font-bold">{formatINR(p.premium)}/yr</td>
                          <td className="px-5 py-3.5 text-slate-600">{formatDate(p.startDate)} – {formatDate(p.endDate)}</td>
                          <td className="px-5 py-3.5"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{p.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'claims' && (
            <div className="card overflow-hidden">
              <h2 className="border-b border-slate-200 px-5 py-4 font-bold text-brand-navy">Claims ({claims.length})</h2>
              {claims.length === 0 ? (
                <div className="p-5"><EmptyState title="No claims" description="Claims filed by customers appear here." icon="inbox" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-sm">
                    <thead><tr className="border-b bg-slate-50 text-left text-slate-500"><th className="px-5 py-3">Ref No</th><th className="px-5 py-3">Policy</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Filed</th><th className="px-5 py-3">Status</th></tr></thead>
                    <tbody>
                      {claims.map((c) => (
                        <tr key={c.id} className="border-b border-slate-100 last:border-0">
                          <td className="px-5 py-3.5 font-semibold">{c.refNo}</td>
                          <td className="px-5 py-3.5 text-slate-600">{c.policyNo}<br /><span className="text-xs text-slate-400">{c.type}</span></td>
                          <td className="px-5 py-3.5 font-bold">{formatINR(c.amount)}</td>
                          <td className="px-5 py-3.5 text-slate-600">{formatDate(c.filedDate)}</td>
                          <td className="px-5 py-3.5">
                            <select
                              value={c.status}
                              onChange={(e) => {
                                const next = { ...c, status: e.target.value, timeline: c.timeline.map((t) => ({ ...t, done: t.done || e.target.value === 'Approved' || e.target.value === 'Settled' })) }
                                dispatch(updateClaim(next)); apiClient.put(`/claims/${c.id}`, next); toast(`Claim ${c.refNo} updated to ${e.target.value}.`)
                              }}
                              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                            >
                              <option>Filed</option><option>Under Review</option><option>Approved</option><option>Settled</option><option>Rejected</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'agents' && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-brand-navy">Agents ({agents.length})</h2>
                <button onClick={() => setAgentModal(true)} className="btn-primary !py-2 text-xs"><Plus className="h-4 w-4" /> Create Agent</button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {agents.map((a) => (
                  <div key={a.id} className="card p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-brand-navy">{a.name}</p>
                        <p className="text-sm text-slate-500">{a.email} • {a.phone}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${a.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{a.status}</span>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">Leads: <strong>{a.leads}</strong> • Conversions: <strong>{a.conversions}</strong></p>
                    <button
                      onClick={() => { setAgents(agents.map((x) => (x.id === a.id ? { ...x, leads: x.leads + 1 } : x))); toast(`A lead from the pool was assigned to ${a.name}.`) }}
                      className="btn-secondary mt-3 !py-2 text-xs"
                    >
                      Assign Lead
                    </button>
                  </div>
                ))}
              </div>
              <div className="card mt-4 p-5">
                <h3 className="font-bold text-brand-navy">Lead pool ({leads.length})</h3>
                <p className="mt-1 text-sm text-slate-500">Unassigned and in-progress leads agents can work on.</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {leads.map((l) => (
                    <li key={l.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                      <span><strong>{l.name}</strong> — {l.planInterest} ({l.category})</span>
                      <span className="font-semibold text-slate-500">{l.status}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <PlanFormModal
        modal={planModal}
        onClose={() => setPlanModal(null)}
        onSave={(plan) => {
          if (planModal.mode === 'create') {
            dispatch(addPlan({ ...plan, id: genId('p') }))
            apiClient.post('/plans', plan)
            toast(`Plan "${plan.name}" created (demo).`)
          } else {
            dispatch(updatePlan(plan))
            apiClient.put(`/plans/${plan.id}`, plan)
            toast(`Plan "${plan.name}" updated (demo).`)
          }
          setPlanModal(null)
        }}
      />
      <AgentFormModal
        open={agentModal}
        onClose={() => setAgentModal(false)}
        onSave={(agent) => {
          setAgents([{ ...agent, id: genId('a'), leads: 0, conversions: 0, status: 'Active' }, ...agents])
          toast(`Agent ${agent.name} created (demo).`)
          setAgentModal(false)
        }}
      />
    </div>
  )
}

function PlanFormModal({ modal, onClose, onSave }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  useEffect(() => {
    if (modal?.mode === 'edit' && modal.plan) {
      reset({ ...modal.plan })
    } else if (modal?.mode === 'create') {
      reset({ category: 'health', provider: PROVIDERS[0].name, premium: 10000, coverage: 1000000, durationYears: 1, claimSettlementRatio: 95, rating: 4.5, benefits: '', addOns: '', exclusions: '' })
    }
  }, [modal, reset])

  if (!modal) return null
  const submit = (data) => {
    const plan = {
      ...(modal.plan || {}),
      ...data,
      premium: Number(data.premium),
      coverage: Number(data.coverage),
      durationYears: Number(data.durationYears),
      claimSettlementRatio: Number(data.claimSettlementRatio),
      rating: Number(data.rating),
      benefits: String(data.benefits).split('\n').map((s) => s.trim()).filter(Boolean),
      addOns: String(data.addOns).split(',').map((s) => s.trim()).filter(Boolean),
      exclusions: String(data.exclusions).split('\n').map((s) => s.trim()).filter(Boolean),
      cashless: ['health', 'family-health'].includes(data.category),
      hospitalNetwork: ['health', 'family-health'].includes(data.category) ? '8,500+ hospitals' : null,
      popular: false,
    }
    onSave(plan)
  }

  return (
    <Modal open onClose={onClose} title={modal.mode === 'create' ? 'Add New Plan' : `Edit Plan — ${modal.plan?.name}`} wide>
      <form onSubmit={handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Plan name</label>
          <input className="input" {...register('name', { required: 'Plan name is required' })} />
          {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" {...register('category')}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        </div>
        <div>
          <label className="label">Provider</label>
          <select className="input" {...register('provider')}>{PROVIDERS.map((p) => <option key={p.id}>{p.name}</option>)}</select>
        </div>
        <div>
          <label className="label">Premium (₹/yr)</label>
          <input type="number" className="input" {...register('premium', { required: 'Premium is required', min: { value: 1, message: 'Enter a valid premium' } })} />
        </div>
        <div>
          <label className="label">Coverage (₹)</label>
          <input type="number" className="input" {...register('coverage', { required: 'Coverage is required' })} />
        </div>
        <div>
          <label className="label">Duration (years)</label>
          <input type="number" className="input" {...register('durationYears', { required: 'Duration is required', min: { value: 1, message: 'At least 1 year' } })} />
        </div>
        <div>
          <label className="label">Claim settlement % (sample)</label>
          <input type="number" className="input" {...register('claimSettlementRatio', { min: 0, max: 100 })} />
        </div>
        <div>
          <label className="label">Rating (0–5)</label>
          <input type="number" step="0.1" className="input" {...register('rating', { min: 0, max: 5 })} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Benefits (one per line)</label>
          <textarea rows="3" className="input" {...register('benefits')} />
        </div>
        <div>
          <label className="label">Add-ons (comma separated)</label>
          <input className="input" {...register('addOns')} />
        </div>
        <div>
          <label className="label">Exclusions (one per line)</label>
          <textarea rows="2" className="input" {...register('exclusions')} />
        </div>
        <div className="flex gap-3 sm:col-span-2">
          <button type="submit" className="btn-primary flex-1">{modal.mode === 'create' ? 'Create Plan' : 'Save Changes'}</button>
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </Modal>
  )
}

function AgentFormModal({ open, onClose, onSave }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  useEffect(() => { if (open) reset({}) }, [open, reset])
  if (!open) return null
  return (
    <Modal open={open} onClose={onClose} title="Create Agent">
      <form onSubmit={handleSubmit(onSave)} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <input className="input" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" className="input" {...register('email', { required: 'Email is required' })} />
          {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" {...register('phone', { required: 'Phone is required' })} />
          {errors.phone && <p className="mt-1 text-xs font-medium text-red-600">{errors.phone.message}</p>}
        </div>
        <div className="flex gap-3">
          <button type="submit" className="btn-primary flex-1">Create Agent</button>
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </Modal>
  )
}
