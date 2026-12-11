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
import { apiClient, normalizeClaim } from '../services/api'
import { addPlan, updatePlan, removePlan, fetchPlans } from '../store/slices/plansSlice'
import { updateClaim, fetchClaims } from '../store/slices/claimsSlice'
import { updateQuotation, fetchQuotations } from '../store/slices/quoteSlice'
import { fetchPolicies } from '../store/slices/policiesSlice'
import { PROVIDERS, CATEGORIES, categoryById } from '../data/samplePlans'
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

export default function AdminDashboard() {
  const dispatch = useDispatch()
  const { toast } = useToast()
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [errors, setErrors] = useState({})

  const plans = useSelector((s) => s.plans.plans)
  const policies = useSelector((s) => s.policies.list)
  const claims = useSelector((s) => s.claims.list)
  const quotations = useSelector((s) => s.quote.saved)

  // All lists start empty and are loaded from the API. No sample rows.
  const [customers, setCustomers] = useState([])
  const [agents, setAgents] = useState([])
  const [leads, setLeads] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [planModal, setPlanModal] = useState(null) // null | {mode:'create'} | {mode:'edit', plan}
  const [agentModal, setAgentModal] = useState(false)
  const [quoteFilter, setQuoteFilter] = useState('All')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      const errs = {}
      const [leadsRes, customersRes, agentsRes, analyticsRes] = await Promise.allSettled([
        apiClient.getLeads(), apiClient.getCustomers(), apiClient.getAgents(), apiClient.getAnalytics(),
      ])
      if (cancelled) return
      if (leadsRes.status === 'fulfilled') setLeads(leadsRes.value)
      else errs.leads = 'Could not load leads — please sign in again.'
      if (customersRes.status === 'fulfilled') setCustomers(customersRes.value)
      else errs.customers = 'Could not load customers — please sign in again.'
      if (agentsRes.status === 'fulfilled') setAgents(agentsRes.value)
      else errs.agents = 'Could not load agents — please sign in again.'
      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value)
      else errs.analytics = 'Could not load analytics.'
      setErrors(errs)
      dispatch(fetchPlans())
      dispatch(fetchPolicies())
      dispatch(fetchClaims())
      dispatch(fetchQuotations())
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [dispatch])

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

  // Charts are built only from real records. With no policies/claims yet
  // they are empty and labelled as such — never invented sales figures.
  const monthlySales = useMemo(() => {
    const byMonth = {}
    policies.forEach((p) => {
      const k = (p.createdAt || '').slice(0, 7)
      if (!k) return
      byMonth[k] = byMonth[k] || { month: k, premium: 0, policies: 0 }
      byMonth[k].premium += p.premium || 0
      byMonth[k].policies += 1
    })
    return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)).map((d) => ({
      ...d,
      month: new Date(`${d.month}-01`).toLocaleString('en', { month: 'short' }),
    }))
  }, [policies])

  const claimsTrend = useMemo(() => {
    const byMonth = {}
    claims.forEach((c) => {
      const k = (c.filedDate || c.createdAt || '').slice(0, 7)
      if (!k) return
      byMonth[k] = byMonth[k] || { month: k, filed: 0, settled: 0 }
      byMonth[k].filed += 1
      if (c.status === 'Settled') byMonth[k].settled += 1
    })
    return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)).map((d) => ({
      ...d,
      month: new Date(`${d.month}-01`).toLocaleString('en', { month: 'short' }),
    }))
  }, [claims])

  const reloadLeads = async () => {
    try { setLeads(await apiClient.getLeads()) } catch { setErrors((e) => ({ ...e, leads: 'Could not load leads — please sign in again.' })) }
  }

  const filteredQuotations = quotations.filter((q) => quoteFilter === 'All' || q.category === quoteFilter)
  const filteredCustomers = customers.filter((c) =>
    !search || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Sales, customers, plans, quotations, policies, claims and agents — live data from the API. Empty lists mean no records yet.</p>
        </div>
        <span className="badge-sample">Admin role</span>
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
                  { label: 'Premium Collected', value: formatINR(stats.totalPremium) },
                  { label: 'Pending Claims', value: stats.pendingClaims },
                ].map((s) => (
                  <div key={s.label} className="card p-5">
                    <p className="text-2xl font-extrabold text-brand-navy">{s.value}</p>
                    <p className="text-sm font-medium text-slate-500">{s.label}</p>
                  </div>
                ))}
              </div>
              {errors.analytics && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{errors.analytics}</p>}
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-5">
                  <h2 className="font-bold text-brand-navy">Monthly Sales</h2>
                  {monthlySales.length === 0 ? (
                    <p className="mt-3 text-sm text-slate-500">Sample chart — no sales data yet. Sales will appear here once policies are purchased.</p>
                  ) : (
                    <div className="mt-3"><MonthlySalesChart data={monthlySales} /></div>
                  )}
                </div>
                <div className="card p-5">
                  <h2 className="font-bold text-brand-navy">Plans by Category</h2>
                  <div className="mt-3"><CategoryPieChart data={pieData} /></div>
                </div>
              </div>
              <div className="card p-5">
                <h2 className="font-bold text-brand-navy">Claims Trend</h2>
                {claimsTrend.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">Sample chart — no claims data yet.</p>
                ) : (
                  <div className="mt-3"><ClaimsTrendChart data={claimsTrend} /></div>
                )}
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
              {loading ? <div className="p-5"><TableSkeleton /></div> : errors.customers ? (
                <p className="p-5 text-sm text-red-600">{errors.customers}</p>
              ) : filteredCustomers.length === 0 ? (
                <div className="p-5"><EmptyState title="No customers yet" description="Customers who register will appear here." icon="inbox" /></div>
              ) : (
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
                      <button onClick={async () => {
                        const res = await apiClient.del(`/plans/${p.id}`)
                        if (res.ok) { dispatch(removePlan(p.id)); toast(`Plan "${p.name}" deleted.`, 'info') }
                        else toast(res.error || 'Could not delete the plan.', 'error')
                      }} className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-red-400 hover:text-red-500" aria-label="Delete plan"><Trash2 className="h-4 w-4" /></button>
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
                              onChange={async (e) => {
                                const res = await apiClient.patch(`/quotations/${q.id}/status`, { status: e.target.value })
                                if (res.ok) { dispatch(updateQuotation({ id: q.id, status: e.target.value })); toast(`Quotation marked ${e.target.value}.`) }
                                else toast(res.error || 'Could not update the quotation.', 'error')
                              }}
                              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                            >
                              <option>Pending</option><option>Contacted</option><option>Converted</option><option>Not Interested</option>
                            </select>
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              value={q.assignedAgent || ''}
                              onChange={async (e) => {
                                if (!e.target.value) { dispatch(updateQuotation({ id: q.id, assignedAgent: '' })); return }
                                const res = await apiClient.post(`/quotations/${q.id}/assign`, { agentId: e.target.value })
                                if (res.ok) { dispatch(updateQuotation({ id: q.id, assignedAgent: e.target.value })); toast('Agent assigned.') }
                                else toast(res.error || 'Could not assign an agent.', 'error')
                              }}
                              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                            >
                              <option value="">Unassigned</option>
                              {agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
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
                              onChange={async (e) => {
                                const res = await apiClient.patch(`/claims/${c.id}/status`, { status: e.target.value })
                                if (res.ok) {
                                  const next = normalizeClaim(res.data?.data || { ...c, status: e.target.value }, policies)
                                  dispatch(updateClaim(next)); toast(`Claim ${c.refNo} updated to ${e.target.value}.`)
                                } else toast(res.error || 'Could not update the claim.', 'error')
                              }}
                              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-semibold"
                            >
                              <option>Submitted</option><option>Under Review</option><option>Documents Required</option><option>Approved</option><option>Settled</option><option>Rejected</option>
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
                {loading ? <div className="md:col-span-2"><TableSkeleton rows={2} /></div>
                : errors.agents ? <p className="md:col-span-2 text-sm text-red-600">{errors.agents}</p>
                : agents.length === 0 ? <div className="md:col-span-2"><EmptyState title="No agents yet" description="Agents are created from registered user accounts via the API." icon="inbox" /></div>
                : agents.map((a) => (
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
                      onClick={async () => {
                        const next = leads.find((l) => l.status === 'New' && !l.assignedAgent)
                        if (!next) { toast('No unassigned new leads to assign.', 'info'); return }
                        const res = await apiClient.patch(`/leads/${next.id}`, { assignedAgent: a.id })
                        if (res.ok) { await reloadLeads(); toast(`Lead ${next.name} assigned to ${a.name}.`) }
                        else toast(res.error || 'Could not assign the lead.', 'error')
                      }}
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
                {errors.leads ? (
                  <p className="mt-3 text-sm text-red-600">{errors.leads}</p>
                ) : leads.length === 0 ? (
                  <div className="mt-3"><EmptyState title="No leads yet" description="Leads appear here when customers request quotes." icon="inbox" /></div>
                ) : (
                <ul className="mt-3 space-y-2 text-sm">
                  {leads.map((l) => (
                    <li key={l.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
                      <span><strong>{l.name}</strong> — {l.planInterest || l.category || 'General enquiry'}</span>
                      <span className="font-semibold text-slate-500">{l.status}</span>
                    </li>
                  ))}
                </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <PlanFormModal
        modal={planModal}
        onClose={() => setPlanModal(null)}
        onSave={async (plan) => {
          if (planModal.mode === 'create') {
            const res = await apiClient.post('/plans', plan)
            if (res.ok) {
              const created = res.data?.data || plan
              dispatch(addPlan({ ...created, id: created.id || created._id }))
              toast(`Plan "${plan.name}" created.`)
            } else toast(res.error || 'Could not create the plan.', 'error')
          } else {
            const res = await apiClient.put(`/plans/${plan.id}`, plan)
            if (res.ok) { dispatch(updatePlan(plan)); toast(`Plan "${plan.name}" updated.`) }
            else toast(res.error || 'Could not update the plan.', 'error')
          }
          setPlanModal(null)
        }}
      />
      <AgentFormModal
        open={agentModal}
        onClose={() => setAgentModal(false)}
        onSave={async (agent) => {
          // The API creates an agent only from an existing user id
          // (POST /agents { userId }). There is no name/email agent
          // creation endpoint, so this cannot be completed from here.
          toast('Agent creation needs an existing user account — the API has no name/email agent endpoint yet. Register the user first, then create the agent from their user id.', 'error')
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
