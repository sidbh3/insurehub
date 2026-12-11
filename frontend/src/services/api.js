import axios from 'axios'
import { SAMPLE_PLANS } from '../data/samplePlans'

// Real API first. Only the public plan catalogue (sample data by design)
// falls back to SAMPLE_PLANS when the API is unreachable. User-owned
// resources (policies, claims, quotations, leads, customers) NEVER fall
// back to sample data: an empty array is a valid result, and an error
// is thrown so callers show an error state instead of dummy rows.

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

export function getStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem('insurehub_auth') || 'null')
  } catch {
    return null
  }
}

function saveStoredAuth(auth) {
  try {
    localStorage.setItem('insurehub_auth', JSON.stringify(auth))
  } catch {
    // ignore
  }
}

api.interceptors.request.use((config) => {
  const auth = getStoredAuth()
  if (auth?.token) config.headers.Authorization = `Bearer ${auth.token}`
  return config
})

// On 401, try the refresh token once, then retry the original request.
// If refresh fails, drop the stored auth so the app treats the user as
// signed out instead of calling the API with a dead token forever.
let refreshing = null
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    const status = err.response?.status
    const url = original?.url || ''
    if (status === 401 && !original?._retry && !url.includes('/auth/')) {
      original._retry = true
      try {
        if (!refreshing) {
          const auth = getStoredAuth()
          refreshing = axios
            .post(`${api.defaults.baseURL}/auth/refresh`, { refreshToken: auth?.refreshToken })
            .then(({ data }) => {
              const next = { ...getStoredAuth(), token: data.accessToken, refreshToken: data.refreshToken }
              saveStoredAuth(next)
              return next.token
            })
            .finally(() => { refreshing = null })
        }
        const token = await refreshing
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      } catch {
        try { localStorage.removeItem('insurehub_auth') } catch { /* ignore */ }
      }
    }
    return Promise.reject(err)
  },
)

function errInfo(err) {
  return {
    status: err.response?.status || 0,
    offline: !err.response,
    error: err.response?.data?.message || err.response?.data?.error || err.message || 'Request failed',
  }
}

// Backend list endpoints return { success, data: [...], pagination }.
// Accept a bare array, data.data, or data.<key> — anything else is [].
export function unwrapList(data, keys = []) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.data)) return data.data
  for (const k of keys) if (Array.isArray(data?.[k])) return data[k]
  return []
}

function unwrapOne(data) {
  return data?.data ?? data?.plan ?? data?.user ?? data ?? null
}

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const isoDate = (v) => {
  if (!v) return ''
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? String(v) : d.toISOString().slice(0, 10)
}
const idOf = (v) => (v && typeof v === 'object' ? v.id || v._id?.toString?.() || String(v._id || '') : v)

// --- Normalizers: backend (in-memory or MongoDB) -> UI shape -------------
export function normalizePolicy(p) {
  const plan = p.plan && typeof p.plan === 'object' ? p.plan : null
  return {
    id: idOf(p.id ?? p._id),
    policyNo: p.policyNumber || p.policyNo || '',
    planId: plan ? idOf(plan.id ?? plan._id) : p.planId || (typeof p.plan === 'string' ? p.plan : ''),
    planName: p.planName || plan?.name || '',
    provider: p.provider || plan?.provider || plan?.providerName || '',
    category: p.category || plan?.category || '',
    premium: Number(p.premium) || 0,
    coverage: Number(p.coverage) || 0,
    startDate: isoDate(p.startDate),
    endDate: isoDate(p.endDate),
    status: cap(String(p.status || 'active').toLowerCase()) === 'Active' ? 'Active'
      : cap(String(p.status || '').toLowerCase()),
    holderName: p.holderName || '',
    createdAt: isoDate(p.createdAt),
    renewedAt: p.renewedAt ? isoDate(p.renewedAt) : undefined,
    raw: p,
  }
}

export function normalizeClaim(c, policies = []) {
  const policy = policies.find((p) => p.id === idOf(c.policy) || p.policyNo === c.policyNo)
  const filed = isoDate(c.filedDate || c.createdAt)
  const status = c.status || 'Submitted'
  return {
    id: idOf(c.id ?? c._id),
    refNo: c.claimNumber || c.refNo || '',
    policyId: policy?.id || idOf(c.policy) || '',
    policyNo: c.policyNo || policy?.policyNo || '',
    planName: c.planName || policy?.planName || '',
    type: c.type || c.description || '',
    description: c.description || c.type || '',
    amount: Number(c.amount) || 0,
    status,
    filedDate: filed,
    documents: Array.isArray(c.documents) ? c.documents : [],
    timeline: Array.isArray(c.timeline) && c.timeline.length ? c.timeline : [
      { label: 'Claim filed', date: filed || 'Pending', done: true },
      { label: 'Documents verified', date: 'Pending', done: ['Approved', 'Settled'].includes(status) },
      { label: 'Surveyor inspection', date: 'Pending', done: status === 'Settled' },
      { label: 'Amount settled', date: 'Pending', done: status === 'Settled' },
    ],
    createdAt: filed,
    raw: c,
  }
}

export function normalizeQuotation(q) {
  const fd = q.formData || q.details || {}
  return {
    id: idOf(q.id ?? q._id),
    category: q.category || '',
    planName: q.planName || 'Best matching plans',
    premium: Number(q.estimatedPremium ?? q.premium) || 0,
    coverage: Number(fd.coverage ?? q.coverage) || 0,
    name: fd.fullName || fd.businessName || fd.name || q.name || '',
    mobile: fd.mobile || q.mobile || '',
    city: fd.city || fd.destination || q.city || '',
    createdAt: isoDate(q.createdAt),
    status: cap(String(q.status || 'pending').toLowerCase()),
    assignedAgent: q.assignedAgent || null,
    details: fd,
    raw: q,
  }
}

export function normalizeLead(l) {
  return {
    id: idOf(l.id ?? l._id),
    name: l.name || '',
    email: l.email || '',
    phone: l.phone || '',
    category: l.category || '',
    planInterest: l.planInterest || '',
    status: l.status || 'New',
    source: l.source || 'Website quote',
    notes: l.notes || '',
    assignedAgent: l.assignedAgent || null,
    createdAt: isoDate(l.createdAt),
    raw: l,
  }
}

export function normalizeUser(u) {
  return {
    id: idOf(u.id ?? u._id),
    name: u.name || '',
    email: u.email || '',
    phone: u.phone || '',
    role: u.role || 'customer',
    city: u.city || u.address || '',
    address: u.address || '',
    policies: Number(u.policies) || 0,
    joined: isoDate(u.createdAt),
    createdAt: isoDate(u.createdAt),
    raw: u,
  }
}

export function normalizeAgent(a) {
  const user = a.user && typeof a.user === 'object' ? a.user : null
  return {
    id: idOf(a.id ?? a._id),
    name: user?.name || a.name || '',
    email: user?.email || a.email || '',
    phone: user?.phone || a.phone || '',
    leads: Array.isArray(a.leads) ? a.leads.length : Number(a.leads) || 0,
    conversions: Number(a.conversions) || 0,
    status: a.status || 'Active',
    specialization: a.specialization || '',
    raw: a,
  }
}

// --- API client ------------------------------------------------------------
export const apiClient = {
  async getPlans(params = {}) {
    try {
      const { data } = await api.get('/plans', { params: { limit: 100, ...params } })
      const list = unwrapList(data, ['plans'])
      return list.length ? list : SAMPLE_PLANS
    } catch {
      return SAMPLE_PLANS // catalogue only: sample plans are the catalogue
    }
  },
  async getPlan(id) {
    try {
      const { data } = await api.get(`/plans/${id}`)
      return unwrapOne(data)
    } catch {
      return SAMPLE_PLANS.find((p) => p.id === id) || null
    }
  },
  async getPolicies() {
    const { data } = await api.get('/policies', { params: { limit: 100 } })
    return unwrapList(data, ['policies']).map(normalizePolicy)
  },
  async getClaims() {
    const { data } = await api.get('/claims', { params: { limit: 100 } })
    return unwrapList(data, ['claims']).map((c) => normalizeClaim(c))
  },
  async getLeads() {
    const { data } = await api.get('/leads', { params: { limit: 100 } })
    return unwrapList(data, ['leads']).map(normalizeLead)
  },
  async getQuotations() {
    const { data } = await api.get('/quotations', { params: { limit: 100 } })
    return unwrapList(data, ['quotations']).map(normalizeQuotation)
  },
  async getCustomers(params = {}) {
    const { data } = await api.get('/users', { params: { limit: 100, ...params } })
    return unwrapList(data, ['users']).map(normalizeUser)
  },
  async getAgents() {
    const { data } = await api.get('/agents', { params: { limit: 100 } })
    return unwrapList(data, ['agents']).map(normalizeAgent)
  },
  async getAnalytics() {
    const { data } = await api.get('/admin/analytics')
    return data?.data || data || null
  },
  async getMe() {
    const { data } = await api.get('/auth/me')
    return unwrapOne(data)?.user || unwrapOne(data)
  },
  // Writes return { ok, data } / { ok:false, error, status, offline }.
  // Callers must only treat ok:true as success.
  async post(path, payload) {
    try {
      const { data } = await api.post(path, payload)
      return { ok: true, data }
    } catch (err) {
      return { ok: false, ...errInfo(err) }
    }
  },
  async put(path, payload) {
    try {
      const { data } = await api.put(path, payload)
      return { ok: true, data }
    } catch (err) {
      return { ok: false, ...errInfo(err) }
    }
  },
  async patch(path, payload) {
    try {
      const { data } = await api.patch(path, payload)
      return { ok: true, data }
    } catch (err) {
      return { ok: false, ...errInfo(err) }
    }
  },
  async del(path) {
    try {
      const { data } = await api.delete(path)
      return { ok: true, data }
    } catch (err) {
      return { ok: false, ...errInfo(err) }
    }
  },
  async login(email, password) {
    try {
      const { data } = await api.post('/auth/login', { email, password })
      return { ok: true, data }
    } catch (err) {
      return { ok: false, ...errInfo(err) }
    }
  },
  async register(payload) {
    try {
      const { data } = await api.post('/auth/register', payload)
      return { ok: true, data }
    } catch (err) {
      return { ok: false, ...errInfo(err) }
    }
  },
  // InsureBot — public endpoint, no login needed. Returns { ok, data } where
  // data is { reply, suggestions, plans? } from POST /chatbot/message.
  async chatBot(message) {
    try {
      const { data } = await api.post('/chatbot/message', { message })
      return { ok: true, data }
    } catch (err) {
      return { ok: false, ...errInfo(err) }
    }
  },
}

export default api
