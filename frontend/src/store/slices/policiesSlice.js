import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { loadLocal, saveLocal } from '../../utils/auth'
import { apiClient } from '../../services/api'

// Discard the old seeded sample rows (pol1/pol2/pol3) if they are in
// localStorage from before this fix. A fresh user starts with [].
const SAMPLE_IDS = new Set(['pol1', 'pol2', 'pol3'])
function loadClean() {
  const stored = loadLocal('policies', [])
  if (!Array.isArray(stored)) return []
  return stored.some((p) => SAMPLE_IDS.has(p?.id)) ? [] : stored
}

export const fetchPolicies = createAsyncThunk('policies/fetchPolicies', async () => {
  return apiClient.getPolicies()
})

const initialState = {
  list: loadClean(),
  loading: false,
  error: null,
}

const policiesSlice = createSlice({
  name: 'policies',
  initialState,
  reducers: {
    setPolicies(state, action) {
      state.list = Array.isArray(action.payload) ? action.payload : []
      state.error = null
      saveLocal('policies', state.list)
    },
    clearPolicies(state) {
      state.list = []
      state.error = null
      saveLocal('policies', [])
    },
    addPolicy(state, action) {
      state.list = [action.payload, ...state.list]
      saveLocal('policies', state.list)
    },
    updatePolicy(state, action) {
      state.list = state.list.map((p) => (p.id === action.payload.id ? { ...p, ...action.payload } : p))
      saveLocal('policies', state.list)
    },
    renewPolicy(state, action) {
      const { id } = action.payload
      state.list = state.list.map((p) => {
        if (p.id !== id) return p
        const end = new Date(p.endDate)
        const newEnd = new Date(end)
        newEnd.setFullYear(newEnd.getFullYear() + (p.durationYears || 1))
        return {
          ...p,
          startDate: end.toISOString().slice(0, 10),
          endDate: newEnd.toISOString().slice(0, 10),
          status: 'Active',
          renewedAt: new Date().toISOString(),
        }
      })
      saveLocal('policies', state.list)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPolicies.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchPolicies.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
        saveLocal('policies', state.list)
      })
      .addCase(fetchPolicies.rejected, (state, action) => {
        state.loading = false
        state.error = action.error?.message || 'Could not load policies.'
      })
  },
})

export const { setPolicies, clearPolicies, addPolicy, updatePolicy, renewPolicy } = policiesSlice.actions
export default policiesSlice.reducer
