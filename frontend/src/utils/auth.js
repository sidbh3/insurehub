const KEYS = {
  auth: 'insurehub_auth',
  policies: 'insurehub_policies',
  claims: 'insurehub_claims',
  quotations: 'insurehub_quotations',
  leads: 'insurehub_leads',
  profile: 'insurehub_profile',
}

export function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(KEYS[key] || key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function saveLocal(key, value) {
  try {
    localStorage.setItem(KEYS[key] || key, JSON.stringify(value))
  } catch {
    // storage unavailable — ignore
  }
}

export function removeLocal(key) {
  try {
    localStorage.removeItem(KEYS[key] || key)
  } catch {
    // ignore
  }
}

export const genId = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const genClaimRef = () => `CLM-${Math.floor(1000 + Math.random() * 9000)}`

export const genPolicyNo = (category = 'GEN') =>
  `IH-${String(category).slice(0, 2).toUpperCase()}-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`
