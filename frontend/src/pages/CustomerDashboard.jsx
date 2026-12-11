import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import {
  LayoutDashboard, ShieldCheck, FileText, RefreshCw, User, Download, Plus, Clock,
  CheckCircle2, AlertTriangle, Search, ChevronRight, Upload, X,
} from 'lucide-react'
import { formatINR, formatINRCompact, formatDate, daysUntil } from '../utils/format'
import { downloadPolicyPdf } from '../utils/pdf'
import { updatePolicy, fetchPolicies } from '../store/slices/policiesSlice'
import { addClaim, fetchClaims } from '../store/slices/claimsSlice'
import { updateProfile } from '../store/slices/authSlice'
import { updateQuotation, removeQuotation, fetchQuotations } from '../store/slices/quoteSlice'
import { fetchPlans } from '../store/slices/plansSlice'
import { saveLocal } from '../utils/auth'
import { apiClient, normalizeClaim, normalizePolicy } from '../services/api'
import { useToast } from '../components/Toast'
import EmptyState from '../components/EmptyState'
import { TableSkeleton } from '../components/Skeleton'
import { CATEGORIES, categoryById, planById } from '../data/samplePlans'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'policies', label: 'My Policies', icon: ShieldCheck },
  { id: 'renewals', label: 'Renewals', icon: RefreshCw },
  { id: 'claims', label: 'My Claims', icon: FileText },
  { id: 'quotations', label: 'My Quotations', icon: Search },
  { id: 'profile', label: 'Profile', icon: User },
]

const CLAIM_STATUS_STYLES = {
  Filed: 'bg-blue-100 text-blue-800',
  Submitted: 'bg-blue-100 text-blue-800',
  'Documents Required': 'bg-amber-100 text-amber-800',
  'Under Review': 'bg-amber-100 text-amber-800',
  Approved: 'bg-emerald-100 text-emerald-800',
  Settled: 'bg-emerald-100 text-emerald-800',
  Rejected: 'bg-red-100 text-red-800',
}

export default function CustomerDashboard() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'overview'
  const dispatch = useDispatch()
  const { toast } = useToast()
  const { user } = useSelector((s) => s.auth)
  const policies = useSelector((s) => s.policies.list)
  const policiesLoading = useSelector((s) => s.policies.loading)
  const policiesError = useSelector((s) => s.policies.error)
  const claims = useSelector((s) => s.claims.list)
  const claimsError = useSelector((s) => s.claims.error)
  const quotations = useSelector((s) => s.quote.saved)
  const quotationsError = useSelector((s) => s.quote.error)
  const dataError = policiesError || claimsError || quotationsError

  // Load the signed-in user's own data from the API. A new user gets
  // empty lists — never sample rows belonging to someone else.
  useEffect(() => {
    if (!user?.id) return
    dispatch(fetchPlans())
    dispatch(fetchPolicies())
    dispatch(fetchClaims())
    dispatch(fetchQuotations())
  }, [dispatch, user?.id])

  const reload = () => {
    dispatch(fetchPolicies())
    dispatch(fetchClaims())
    dispatch(fetchQuotations())
  }

  const [claimFormOpen, setClaimFormOpen] = useState(false)
  const [claimDocs, setClaimDocs] = useState([])
  const [profileSaved, setProfileSaved] = useState(false)

  const setTab = (t) => setParams({ tab: t })

  const stats = useMemo(() => {
    const active = policies.filter((p) => p.status === 'Active').length
    const expiring = policies.filter((p) => {
      const d = daysUntil(p.endDate)
      return d !== null && d >= 0 && d <= 60
    }).length
    const pendingClaims = claims.filter((c) => !['Approved', 'Settled', 'Rejected'].includes(c.status)).length
    const totalCoverage = policies.reduce((s, p) => s + (p.coverage || 0), 0)
    return { total: policies.length, active, expiring, pendingClaims, totalCoverage }
  }, [policies, claims])

  const renewals = useMemo(
    () => [...policies].sort((a, b) => new Date(a.endDate) - new Date(b.endDate)),
    [policies],
  )

  const handleRenew = async (policy) => {
    const res = await apiClient.post(`/renewals/${policy.id}/renew`, {})
    if (res.ok) {
      const updated = normalizePolicy(res.data?.data || res.data)
      dispatch(updatePolicy(updated))
      toast(`Policy ${policy.policyNo} renewed. New expiry ${updated.endDate}.`)
    } else {
      toast(res.error || 'Renewal failed. Please try again.', 'error')
    }
  }

  const loadError = dataError ? (
    <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      Could not load your data — please sign in again.{' '}
      <button onClick={reload} className="font-bold underline">Retry</button>
    </div>
  ) : null

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
            Welcome back, {user?.name || 'Customer'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Manage your policies, claims, renewals and quotations in one place.</p>
        </div>
        <Link to="/compare" className="btn-primary">Buy New Policy</Link>
      </div>

      {loadError}
      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <aside className="card h-fit p-3 lg:sticky lg:top-24">
          <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
                  tab === t.id ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
                {t.id === 'claims' && stats.pendingClaims > 0 && (
                  <span className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold ${tab === t.id ? 'bg-white text-blue-700' : 'bg-amber-100 text-amber-800'}`}>
                    {stats.pendingClaims}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        <div className="min-w-0">
          {tab === 'overview' && (
            <OverviewTab stats={stats} policies={policies} claims={claims} setTab={setTab} loading={policiesLoading} />
          )}
          {tab === 'policies' && (
            <PoliciesTab policies={policies} onRenew={handleRenew} />
          )}
          {tab === 'renewals' && (
            <RenewalsTab policies={renewals} onRenew={handleRenew} />
          )}
          {tab === 'claims' && (
            <ClaimsTab
              claims={claims}
              policies={policies}
              open={claimFormOpen}
              setOpen={setClaimFormOpen}
              docs={claimDocs}
              setDocs={setClaimDocs}
            />
          )}
          {tab === 'quotations' && <QuotationsTab quotations={quotations} />}
          {tab === 'profile' && <ProfileTab user={user} saved={profileSaved} setSaved={setProfileSaved} />}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="card p-5">
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}><Icon className="h-5 w-5" /></span>
      <p className="mt-3 text-2xl font-extrabold text-brand-navy">{value}</p>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
    </div>
  )
}

function OverviewTab({ stats, policies, claims, setTab, loading }) {
  if (loading && policies.length === 0 && claims.length === 0) {
    return <div className="card p-5"><TableSkeleton rows={4} /></div>
  }
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ShieldCheck} label="Total Policies" value={stats.total} sub={`${stats.active} active`} color="bg-blue-50 text-blue-600" />
        <StatCard icon={CheckCircle2} label="Active Policies" value={stats.active} sub={`Total cover ${formatINRCompact(stats.totalCoverage)}`} color="bg-emerald-50 text-emerald-600" />
        <StatCard icon={AlertTriangle} label="Expiring Soon" value={stats.expiring} sub="Within the next 60 days" color="bg-amber-50 text-amber-600" />
        <StatCard icon={Clock} label="Pending Claims" value={stats.pendingClaims} sub={`${claims.length} claim(s) total`} color="bg-violet-50 text-violet-600" />
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-brand-navy">Recent Policies</h2>
          <button onClick={() => setTab('policies')} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline">View all <ChevronRight className="h-4 w-4" /></button>
        </div>
        {policies.length === 0 ? (
          <div className="mt-4"><EmptyState title="No policies yet" description="Buy your first plan and it will show up here." action={<Link to="/compare" className="btn-primary">Browse Plans</Link>} /></div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {policies.slice(0, 3).map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-semibold text-slate-800">{p.planName}</p>
                  <p className="text-xs text-slate-400">{p.policyNo} • {p.provider}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-brand-navy">{formatINR(p.premium)}/yr</p>
                  <p className="text-xs text-slate-400">Expires {formatDate(p.endDate)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-brand-navy">Recent Claims</h2>
          <button onClick={() => setTab('claims')} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline">View all <ChevronRight className="h-4 w-4" /></button>
        </div>
        {claims.length === 0 ? (
          <div className="mt-4"><EmptyState title="No claims filed" description="File a claim from the My Claims tab whenever you need to." icon="file" /></div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {claims.slice(0, 3).map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-semibold text-slate-800">{c.refNo} — {c.planName}</p>
                  <p className="text-xs text-slate-400">Filed {formatDate(c.filedDate)} • {formatINR(c.amount)}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${CLAIM_STATUS_STYLES[c.status] || 'bg-slate-100 text-slate-600'}`}>{c.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function PoliciesTab({ policies, onRenew }) {
  if (!policies.length) {
    return <EmptyState title="No policies yet" description="Your purchased policies will appear here with download and renewal options." action={<Link to="/compare" className="btn-primary">Browse Plans</Link>} />
  }
  return (
    <div className="space-y-4">
      {policies.map((p) => {
        const d = daysUntil(p.endDate)
        const plan = planById(p.planId)
        const provider = p.provider || plan?.provider || ''
        const category = p.category || plan?.category || ''
        return (
          <div key={p.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold text-brand-navy">{p.planName}</p>
                <p className="text-sm text-slate-500">{provider}{category ? ` • ${categoryById(category)?.label || category}` : ''}</p>
                <p className="mt-1 text-xs text-slate-400">Policy No: {p.policyNo}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{p.status}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div><p className="text-xs text-slate-400">Coverage</p><p className="font-bold">{formatINRCompact(p.coverage)}</p></div>
              <div><p className="text-xs text-slate-400">Premium</p><p className="font-bold">{formatINR(p.premium)}/yr</p></div>
              <div><p className="text-xs text-slate-400">Start date</p><p className="font-bold">{formatDate(p.startDate)}</p></div>
              <div><p className="text-xs text-slate-400">End date</p><p className="font-bold">{formatDate(p.endDate)}{d !== null && d <= 60 && d >= 0 ? ` (${d}d left)` : ''}</p></div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => downloadPolicyPdf(p)} className="btn-secondary !py-2 text-xs"><Download className="h-3.5 w-3.5" /> Download Policy PDF (Sample)</button>
              <Link to={`/claim/new?policy=${p.policyNo}`} className="btn-secondary !py-2 text-xs"><FileText className="h-3.5 w-3.5" /> File a Claim</Link>
              {d !== null && d <= 60 && (
                <button onClick={() => onRenew(p)} className="btn-primary !py-2 text-xs"><RefreshCw className="h-3.5 w-3.5" /> Renew Now</button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function RenewalsTab({ policies, onRenew }) {
  const due = policies.filter((p) => {
    const d = daysUntil(p.endDate)
    return d !== null && d <= 60
  })
  return (
    <div className="space-y-4">
      <div className="card p-5">
        <h2 className="font-bold text-brand-navy">Renewals due soon</h2>
        <p className="mt-1 text-sm text-slate-500">Policies expiring within 60 days — or already past their end date. Renewal extends the policy by its term (test mode, no real payment).</p>
      </div>
      {due.length === 0 ? (
        <EmptyState title="No renewals due" description="Nothing is expiring in the next 60 days. You're all covered!" icon="inbox" />
      ) : (
        due.map((p) => {
          const d = daysUntil(p.endDate)
          return (
            <div key={p.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-bold text-brand-navy">{p.planName}</p>
                <p className="text-sm text-slate-500">{p.policyNo} • {p.provider}</p>
                <p className={`mt-1 text-sm font-semibold ${d < 0 ? 'text-red-600' : d <= 30 ? 'text-amber-600' : 'text-slate-600'}`}>
                  {d < 0 ? `Expired ${Math.abs(d)} day(s) ago` : d === 0 ? 'Expires today' : `Expires in ${d} day(s)`} — {formatDate(p.endDate)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-extrabold text-brand-navy">{formatINR(p.premium)}/yr</span>
                <button onClick={() => onRenew(p)} className="btn-primary !py-2 text-xs"><RefreshCw className="h-3.5 w-3.5" /> Renew Now</button>
              </div>
            </div>
          )
        })
      )}
      <div className="card p-5">
        <h3 className="font-bold text-brand-navy">Renewal history</h3>
        <p className="mt-1 text-sm text-slate-500">
          {policies.filter((p) => p.renewedAt).length
            ? policies.filter((p) => p.renewedAt).map((p) => `${p.policyNo} renewed ${formatDate(p.renewedAt)}`).join(' • ')
            : 'No renewals completed yet in this demo session.'}
        </p>
      </div>
    </div>
  )
}

function ClaimsTab({ claims, policies, open, setOpen, docs, setDocs }) {
  const dispatch = useDispatch()
  const { toast } = useToast()
  const [expanded, setExpanded] = useState(claims[0]?.id || null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const submitClaim = async (data) => {
    const policy = policies.find((p) => p.id === data.policyId)
    if (!policy) {
      toast('Select a policy for this claim.', 'error')
      return
    }
    const res = await apiClient.post('/claims', {
      policyId: policy.id,
      amount: Number(data.amount) || 0,
      description: `${data.type} — ${data.description} (incident ${data.incidentDate})`,
    })
    if (!res.ok) {
      toast(res.error || 'Could not file the claim. Please try again.', 'error')
      return
    }
    const claim = normalizeClaim(res.data?.data || res.data, policies)
    dispatch(addClaim(claim))
    toast(`Claim filed successfully. Reference: ${claim.refNo}`)
    setDocs([])
    reset()
    setOpen(false)
    setExpanded(claim.id)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-brand-navy">My Claims</h2>
        <button onClick={() => setOpen(!open)} className="btn-primary !py-2 text-xs">
          {open ? <><X className="h-4 w-4" /> Cancel</> : <><Plus className="h-4 w-4" /> File New Claim</>}
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit(submitClaim)} className="card space-y-4 p-5">
          <h3 className="font-bold text-brand-navy">Submit a new claim</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Policy</label>
              <select className="input" {...register('policyId', { required: 'Select a policy' })}>
                <option value="">Select policy</option>
                {policies.map((p) => <option key={p.id} value={p.id}>{p.policyNo} — {p.planName}</option>)}
              </select>
              {errors.policyId && <p className="mt-1 text-xs font-medium text-red-600">{errors.policyId.message}</p>}
            </div>
            <div>
              <label className="label">Claim type</label>
              <select className="input" {...register('type', { required: 'Select claim type' })}>
                <option value="">Select type</option>
                <option>Hospitalisation</option>
                <option>Accident — own damage</option>
                <option>Third-party liability</option>
                <option>Theft</option>
                <option>Trip cancellation</option>
                <option>Other</option>
              </select>
              {errors.type && <p className="mt-1 text-xs font-medium text-red-600">{errors.type.message}</p>}
            </div>
            <div>
              <label className="label">Claim amount (₹)</label>
              <input type="number" min="1" className="input" placeholder="e.g. 25000" {...register('amount', { required: 'Amount is required', min: { value: 1, message: 'Enter a valid amount' } })} />
              {errors.amount && <p className="mt-1 text-xs font-medium text-red-600">{errors.amount.message}</p>}
            </div>
            <div>
              <label className="label">Incident date</label>
              <input type="date" className="input" {...register('incidentDate', { required: 'Incident date is required' })} />
              {errors.incidentDate && <p className="mt-1 text-xs font-medium text-red-600">{errors.incidentDate.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea rows="3" className="input" placeholder="Describe what happened…" {...register('description', { required: 'Description is required' })} />
              {errors.description && <p className="mt-1 text-xs font-medium text-red-600">{errors.description.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="label">Supporting documents (file names stored in demo)</label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 hover:border-blue-400">
                <Upload className="h-4 w-4 text-blue-600" /> Choose files
                <input type="file" multiple className="hidden" onChange={(e) => setDocs((d) => [...d, ...Array.from(e.target.files || []).map((f) => f.name)])} />
              </label>
              {docs.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {docs.map((d, i) => (
                    <span key={i} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                      {d} <button type="button" onClick={() => setDocs(docs.filter((_, j) => j !== i))} aria-label="Remove file"><X className="h-3 w-3" /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">Submit Claim</button>
        </form>
      )}

      {claims.length === 0 ? (
        <EmptyState title="No claims yet" description="File your first claim using the button above." icon="file" />
      ) : (
        claims.map((c) => (
          <div key={c.id} className="card overflow-hidden">
            <button onClick={() => setExpanded(expanded === c.id ? null : c.id)} className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left">
              <div>
                <p className="font-bold text-brand-navy">{c.refNo} — {c.planName}</p>
                <p className="text-sm text-slate-500">{c.type} • Filed {formatDate(c.filedDate)} • {formatINR(c.amount)}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${CLAIM_STATUS_STYLES[c.status] || 'bg-slate-100 text-slate-600'}`}>{c.status}</span>
            </button>
            {expanded === c.id && (
              <div className="border-t border-slate-100 px-5 py-4">
                <h4 className="text-sm font-bold text-brand-navy">Status timeline</h4>
                <ol className="mt-3 space-y-3">
                  {c.timeline.map((t, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${t.done ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                        {t.done ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-3.5 w-3.5" />}
                      </span>
                      <span className={t.done ? 'font-medium text-slate-700' : 'text-slate-400'}>{t.label}</span>
                      <span className="ml-auto text-xs text-slate-400">{t.date}</span>
                    </li>
                  ))}
                </ol>
                {c.documents?.length > 0 && (
                  <p className="mt-4 text-xs text-slate-500">Documents: {c.documents.join(', ')}</p>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}

function QuotationsTab({ quotations }) {
  const dispatch = useDispatch()
  const { toast } = useToast()
  if (!quotations.length) {
    return <EmptyState title="No saved quotations" description="Quotes you request are saved here so you can compare or continue later." action={<Link to="/quote/health" className="btn-primary">Get a Quote</Link>} />
  }
  return (
    <div className="space-y-4">
      {quotations.map((q) => (
        <div key={q.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="font-bold text-brand-navy">{q.planName || 'Quotation'} — {categoryById(q.category)?.label || q.category}</p>
            <p className="text-sm text-slate-500">
              {q.name} • {q.city} • Saved {formatDate(q.createdAt)}
              {q.coverage ? ` • Cover ${formatINRCompact(q.coverage)}` : ''}
              {q.premium ? ` • Premium ${formatINR(q.premium)}/yr` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${q.status === 'Converted' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{q.status}</span>
            <Link to={`/compare?category=${q.category}`} className="btn-secondary !py-2 text-xs">Compare Plans</Link>
            <button
              onClick={() => { dispatch(removeQuotation(q.id)); toast('Quotation removed.', 'info') }}
              className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-red-400 hover:text-red-500"
              aria-label="Delete quotation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function ProfileTab({ user, saved, setSaved }) {
  const dispatch = useDispatch()
  const { toast } = useToast()
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      city: user?.city || '',
      pincode: user?.pincode || '',
      familyMembers: user?.familyMembers || '',
    },
  })
  const pwForm = useForm()

  const saveProfile = async (data) => {
    const res = await apiClient.put('/users/profile', data)
    if (res.ok) {
      dispatch(updateProfile(res.data?.user || data))
    } else {
      dispatch(updateProfile(data))
      toast('Profile saved locally — the server could not be reached.', 'info')
    }
    saveLocal('profile', data)
    setSaved(true)
    toast('Profile updated successfully.')
    setTimeout(() => setSaved(false), 3000)
  }

  const changePassword = (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast('New passwords do not match.', 'error')
      return
    }
    toast('Password change is not supported by the API yet — use "Forgot password" on the login page to reset it.', 'info')
    pwForm.reset()
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(saveProfile)} className="card space-y-4 p-6">
        <h2 className="text-lg font-bold text-brand-navy">Profile details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Full name</label>
            <input className="input" {...register('name', { required: 'Name is required' })} />
            {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" {...register('email', { required: 'Email is required' })} />
          </div>
          <div>
            <label className="label">Mobile</label>
            <input className="input" {...register('phone', { pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit mobile number' } })} />
            {errors.phone && <p className="mt-1 text-xs font-medium text-red-600">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="label">Family members</label>
            <input type="number" min="1" max="10" className="input" placeholder="e.g. 3" {...register('familyMembers')} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <input className="input" placeholder="House no, street, area" {...register('address')} />
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" {...register('city')} />
          </div>
          <div>
            <label className="label">PIN code</label>
            <input className="input" {...register('pincode', { pattern: { value: /^\d{6}$/, message: 'Enter a valid 6-digit PIN code' } })} />
            {errors.pincode && <p className="mt-1 text-xs font-medium text-red-600">{errors.pincode.message}</p>}
          </div>
        </div>
        <button type="submit" className="btn-primary">{saved ? 'Saved ✓' : 'Save Changes'}</button>
      </form>

      <form onSubmit={pwForm.handleSubmit(changePassword)} className="card space-y-4 p-6">
        <h2 className="text-lg font-bold text-brand-navy">Change password</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Current password</label>
            <input type="password" className="input" {...pwForm.register('currentPassword', { required: 'Current password is required' })} />
            {pwForm.formState.errors.currentPassword && <p className="mt-1 text-xs font-medium text-red-600">Current password is required</p>}
          </div>
          <div>
            <label className="label">New password</label>
            <input type="password" className="input" {...pwForm.register('newPassword', { required: 'New password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
            {pwForm.formState.errors.newPassword && <p className="mt-1 text-xs font-medium text-red-600">{pwForm.formState.errors.newPassword.message}</p>}
          </div>
          <div>
            <label className="label">Confirm new password</label>
            <input type="password" className="input" {...pwForm.register('confirmPassword', { required: 'Please confirm the new password' })} />
          </div>
        </div>
        <button type="submit" className="btn-secondary">Update Password</button>
      </form>
    </div>
  )
}
