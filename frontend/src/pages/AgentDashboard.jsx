import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Mail, Phone, Users, TrendingUp, CheckCircle2, Clock, FileText } from 'lucide-react'
import { categoryById } from '../data/samplePlans'
import { apiClient } from '../services/api'
import { fetchQuotations } from '../store/slices/quoteSlice'
import { formatDate } from '../utils/format'
import { useToast } from '../components/Toast'
import EmptyState from '../components/EmptyState'
import { TableSkeleton } from '../components/Skeleton'

const STATUSES = ['New', 'Contacted', 'Interested', 'Converted', 'Not Interested']

const STATUS_STYLE = {
  New: 'bg-blue-100 text-blue-800',
  Contacted: 'bg-amber-100 text-amber-800',
  Interested: 'bg-violet-100 text-violet-800',
  Converted: 'bg-emerald-100 text-emerald-800',
  'Not Interested': 'bg-slate-100 text-slate-500',
}

export default function AgentDashboard() {
  const dispatch = useDispatch()
  const { toast } = useToast()
  const { user } = useSelector((s) => s.auth)
  const quotations = useSelector((s) => s.quote.saved)
  // Leads start empty and come from the API only — no sample leads.
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    let cancelled = false
    apiClient.getLeads()
      .then((data) => { if (!cancelled) setLeads(data) })
      .catch(() => { if (!cancelled) setLoadError('Could not load leads — please sign in again.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    dispatch(fetchQuotations())
    return () => { cancelled = true }
  }, [dispatch])

  const conversions = leads.filter((l) => l.status === 'Converted').length
  const pending = leads.filter((l) => !['Converted', 'Not Interested'].includes(l.status)).length
  const filtered = leads.filter((l) => statusFilter === 'All' || l.status === statusFilter)

  const updateStatus = async (id, status) => {
    const res = await apiClient.patch(`/leads/${id}/status`, { status })
    if (res.ok) {
      setLeads(leads.map((l) => (l.id === id ? { ...l, status } : l)))
      toast(`Lead status updated to ${status}.`)
    } else {
      toast(res.error || 'Could not update the lead.', 'error')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">Agent Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Welcome, {user?.name || 'Agent'} — work your assigned leads and track conversions.</p>
        </div>
        <span className="badge-sample">Agent role</span>
      </div>

      {loadError && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{loadError}</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Users className="h-5 w-5" /></span>
          <p className="mt-3 text-2xl font-extrabold text-brand-navy">{leads.length}</p>
          <p className="text-sm font-medium text-slate-500">Assigned Leads</p>
        </div>
        <div className="card p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Clock className="h-5 w-5" /></span>
          <p className="mt-3 text-2xl font-extrabold text-brand-navy">{pending}</p>
          <p className="text-sm font-medium text-slate-500">Leads In Progress</p>
        </div>
        <div className="card p-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><TrendingUp className="h-5 w-5" /></span>
          <p className="mt-3 text-2xl font-extrabold text-brand-navy">{conversions}</p>
          <p className="text-sm font-medium text-slate-500">Conversions</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <h2 className="font-bold text-brand-navy">Assigned Leads ({filtered.length})</h2>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input !w-auto">
              <option value="All">All statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {loading ? (
            <div className="p-5"><TableSkeleton /></div>
          ) : filtered.length === 0 ? (
            <div className="p-5"><EmptyState title="No leads in this status" description="Leads appear here when customers request quotes." icon="inbox" /></div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((lead) => (
                <div key={lead.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-brand-navy">{lead.name}</p>
                      <p className="text-sm text-slate-500">{lead.planInterest || 'General enquiry'} • {categoryById(lead.category)?.label || lead.category || '—'}</p>
                      <p className="mt-1 text-xs text-slate-400">Source: {lead.source} • Added {formatDate(lead.createdAt)}</p>
                      {lead.notes && <p className="mt-1.5 text-sm italic text-slate-500">“{lead.notes}”</p>}
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[lead.status]}`}>{lead.status}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <a href={`mailto:${lead.email}`} className="btn-secondary !px-3 !py-1.5 text-xs"><Mail className="h-3.5 w-3.5" /> {lead.email}</a>
                    <a href={`tel:${(lead.phone || '').replace(/\s/g, '')}`} className="btn-secondary !px-3 !py-1.5 text-xs"><Phone className="h-3.5 w-3.5" /> {lead.phone}</a>
                    <select
                      value={lead.status}
                      onChange={(e) => updateStatus(lead.id, e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                      aria-label="Update lead status"
                    >
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 font-bold text-brand-navy"><CheckCircle2 className="h-5 w-5 text-emerald-500" /> Conversion Summary</h2>
            <div className="mt-4 space-y-3">
              {STATUSES.map((s) => {
                const count = leads.filter((l) => l.status === s).length
                const pct = leads.length ? Math.round((count / leads.length) * 100) : 0
                return (
                  <div key={s}>
                    <div className="flex justify-between text-sm"><span className="font-medium text-slate-600">{s}</span><span className="font-bold">{count} ({pct}%)</span></div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="card p-5">
            <h2 className="flex items-center gap-2 font-bold text-brand-navy"><FileText className="h-5 w-5 text-blue-600" /> Quotation History</h2>
            {quotations.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No quotations yet.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {quotations.slice(0, 5).map((q) => (
                  <li key={q.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <span className="font-semibold">{q.name}</span> — {categoryById(q.category)?.label || q.category} • {formatDate(q.createdAt)}
                    <span className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${q.status === 'Converted' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{q.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
