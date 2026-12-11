import { createSlice } from '@reduxjs/toolkit'
import { loadLocal, saveLocal, removeLocal } from '../../utils/auth'
import { apiClient, getStoredAuth } from '../../services/api'
import { DEMO_USERS } from '../../data/samplePlans'
import { setPolicies } from './policiesSlice'
import { setClaims } from './claimsSlice'
import { setQuotations } from './quoteSlice'

// A real JWT is required. Tokens minted by the old demo login
// ('demo-customer', 'demo-admin', 'demo-token', …) are discarded on load —
// the backend rejects them with 401. The only demo-* token ever valid now
// is 'demo-offline-*', issued only when the API is unreachable AND the
// email is one of the three demo accounts.
const persisted = loadLocal('auth', null)
const persistedValid =
  persisted?.user && persisted?.token && !/^demo-(?!offline-)/.test(persisted.token)
    ? persisted
    : null
if (persisted && !persistedValid) removeLocal('auth')

const initialState = {
  user: persistedValid?.user || null,
  token: persistedValid?.token || null,
  refreshToken: persistedValid?.refreshToken || null,
  isAuthenticated: Boolean(persistedValid?.user && persistedValid?.token),
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action) {
      const { user, token, refreshToken } = action.payload || {}
      if (!user || !token) {
        state.error = 'Sign-in failed: no session was returned. Please try again.'
        state.isAuthenticated = false
        return
      }
      state.user = user
      state.token = token
      state.refreshToken = refreshToken || null
      state.isAuthenticated = true
      state.error = null
      saveLocal('auth', { user, token, refreshToken: state.refreshToken })
    },
    loginFailure(state, action) {
      state.error = action.payload
      state.isAuthenticated = false
    },
    logout(state) {
      state.user = null
      state.token = null
      state.refreshToken = null
      state.isAuthenticated = false
      state.error = null
      removeLocal('auth')
    },
    updateProfile(state, action) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        saveLocal('auth', { user: state.user, token: state.token, refreshToken: state.refreshToken })
      }
    },
    clearError(state) {
      state.error = null
    },
  },
})

export const { loginSuccess, loginFailure, logout, updateProfile, clearError } = authSlice.actions

function sessionFrom(data) {
  // Backend returns { success, user, accessToken, refreshToken }
  return {
    user: data?.user || null,
    token: data?.accessToken || null,
    refreshToken: data?.refreshToken || null,
  }
}

// Real login: POST /auth/login first. 401 = wrong credentials, no fallback.
// Offline (API unreachable) + a demo account = clearly-labelled offline
// demo mode only; any other email offline is an error, never a fake account.
export const loginReal = (email, password) => async (dispatch) => {
  const res = await apiClient.login(email, password)
  if (res.ok) {
    const session = sessionFrom(res.data)
    if (!session.token || !session.user) {
      dispatch(loginFailure('Sign-in failed: no session was returned. Please try again.'))
      return { ok: false }
    }
    dispatch(loginSuccess(session))
    return { ok: true, role: session.user.role }
  }
  if (res.offline) {
    const demo = DEMO_USERS.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase())
    if (demo && demo.password === password) {
      dispatch(loginSuccess({
        user: { name: demo.name, email: demo.email, role: demo.role, phone: demo.phone },
        token: `demo-offline-${demo.role}`,
        refreshToken: null,
      }))
      return { ok: true, role: demo.role, offlineDemo: true }
    }
    dispatch(loginFailure('Could not reach the server. Check your connection and try again.'))
    return { ok: false, offline: true }
  }
  dispatch(loginFailure(res.status === 401 ? 'Invalid email or password.' : res.error || 'Sign-in failed.'))
  return { ok: false }
}

// Real registration: POST /auth/register first. 400 "Email already
// registered" is surfaced as-is. Never invents a local account.
export const registerReal = ({ name, email, phone, password }) => async (dispatch) => {
  const res = await apiClient.register({ name, email, phone, password })
  if (res.ok) {
    const session = sessionFrom(res.data)
    if (!session.token || !session.user) {
      dispatch(loginFailure('Account created but no session was returned. Please sign in.'))
      return { ok: false }
    }
    dispatch(loginSuccess(session))
    return { ok: true, role: session.user.role }
  }
  if (res.offline) {
    dispatch(loginFailure('Could not reach the server. Check your connection and try again.'))
    return { ok: false, offline: true }
  }
  dispatch(loginFailure(res.error || 'Registration failed.'))
  return { ok: false }
}

export const logoutReal = () => async (dispatch) => {
  const auth = getStoredAuth()
  if (auth?.refreshToken) {
    try { await apiClient.post('/auth/logout', { refreshToken: auth.refreshToken }) } catch { /* ignore */ }
  }
  // Never leave the previous user's rows behind for the next signer.
  for (const key of ['policies', 'claims', 'quotations', 'leads', 'profile']) removeLocal(key)
  dispatch(setPolicies([]))
  dispatch(setClaims([]))
  dispatch(setQuotations([]))
  dispatch(logout())
}

export default authSlice.reducer
