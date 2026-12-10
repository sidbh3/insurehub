import axios from 'axios'
import { SAMPLE_PLANS, SAMPLE_POLICIES, SAMPLE_CLAIMS, SAMPLE_LEADS, SAMPLE_QUOTATIONS } from '../data/samplePlans'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('insurehub_auth')
    if (raw) {
      const auth = JSON.parse(raw)
      if (auth?.token) config.headers.Authorization = `Bearer ${auth.token}`
    }
  } catch {
    // ignore
  }
  return config
})

// Graceful offline/demo fallback: every read tries the API first, then sample data.
export const apiClient = {
  async getPlans(params = {}) {
    try {
      const { data } = await api.get('/plans', { params })
      return Array.isArray(data) ? data : data.plans || data.data || SAMPLE_PLANS
    } catch {
      return SAMPLE_PLANS
    }
  },
  async getPlan(id) {
    try {
      const { data } = await api.get(`/plans/${id}`)
      return data.plan || data
    } catch {
      return SAMPLE_PLANS.find((p) => p.id === id) || null
    }
  },
  async getPolicies() {
    try {
      const { data } = await api.get('/policies')
      return Array.isArray(data) ? data : data.policies || SAMPLE_POLICIES
    } catch {
      return SAMPLE_POLICIES
    }
  },
  async getClaims() {
    try {
      const { data } = await api.get('/claims')
      return Array.isArray(data) ? data : data.claims || SAMPLE_CLAIMS
    } catch {
      return SAMPLE_CLAIMS
    }
  },
  async getLeads() {
    try {
      const { data } = await api.get('/leads')
      return Array.isArray(data) ? data : data.leads || SAMPLE_LEADS
    } catch {
      return SAMPLE_LEADS
    }
  },
  async getQuotations() {
    try {
      const { data } = await api.get('/quotations')
      return Array.isArray(data) ? data : data.quotations || SAMPLE_QUOTATIONS
    } catch {
      return SAMPLE_QUOTATIONS
    }
  },
  // Writes are best-effort: POST when the API is up, otherwise resolve locally.
  async post(path, payload) {
    try {
      const { data } = await api.post(path, payload)
      return { ok: true, data }
    } catch {
      return { ok: false, offline: true, data: payload }
    }
  },
  async put(path, payload) {
    try {
      const { data } = await api.put(path, payload)
      return { ok: true, data }
    } catch {
      return { ok: false, offline: true, data: payload }
    }
  },
  async login(email, password) {
    try {
      const { data } = await api.post('/auth/login', { email, password })
      return { ok: true, data }
    } catch {
      return { ok: false, offline: true }
    }
  },
}

export default api
