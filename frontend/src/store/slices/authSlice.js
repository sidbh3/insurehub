import { createSlice } from '@reduxjs/toolkit'
import { loadLocal, saveLocal, removeLocal } from '../../utils/auth'
import { DEMO_USERS } from '../../data/samplePlans'

const persisted = loadLocal('auth', null)

const initialState = {
  user: persisted?.user || null,
  token: persisted?.token || null,
  isAuthenticated: Boolean(persisted?.user),
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action) {
      state.user = action.payload.user
      state.token = action.payload.token || 'demo-token'
      state.isAuthenticated = true
      state.error = null
      saveLocal('auth', { user: state.user, token: state.token })
    },
    loginFailure(state, action) {
      state.error = action.payload
      state.isAuthenticated = false
    },
    logout(state) {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      state.error = null
      removeLocal('auth')
    },
    updateProfile(state, action) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        saveLocal('auth', { user: state.user, token: state.token })
      }
    },
    clearError(state) {
      state.error = null
    },
  },
})

export const { loginSuccess, loginFailure, logout, updateProfile, clearError } = authSlice.actions

// Demo login works fully offline — no backend required.
export const loginDemo = (email, password) => (dispatch) => {
  const found = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password,
  )
  if (found) {
    dispatch(loginSuccess({ user: { name: found.name, email: found.email, role: found.role, phone: found.phone }, token: `demo-${found.role}` }))
    return { ok: true, role: found.role }
  }
  // Any other email/password: allow a demo customer account (offline demo mode)
  if (email && password && password.length >= 6) {
    const name = String(email).split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    dispatch(loginSuccess({ user: { name, email, role: 'customer', phone: '' }, token: 'demo-customer' }))
    return { ok: true, role: 'customer' }
  }
  dispatch(loginFailure('Invalid email or password. Use a demo account below.'))
  return { ok: false }
}

export default authSlice.reducer
