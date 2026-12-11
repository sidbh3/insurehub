import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { loadLocal, saveLocal } from '../../utils/auth'
import { apiClient } from '../../services/api'

// Discard the old seeded sample rows (clm1/clm2) from before this fix.
const SAMPLE_IDS = new Set(['clm1', 'clm2'])
function loadClean() {
  const stored = loadLocal('claims', [])
  if (!Array.isArray(stored)) return []
  return stored.some((c) => SAMPLE_IDS.has(c?.id)) ? [] : stored
}

export const fetchClaims = createAsyncThunk('claims/fetchClaims', async () => {
  return apiClient.getClaims()
})

const initialState = {
  list: loadClean(),
  loading: false,
  error: null,
}

const claimsSlice = createSlice({
  name: 'claims',
  initialState,
  reducers: {
    setClaims(state, action) {
      state.list = Array.isArray(action.payload) ? action.payload : []
      state.error = null
      saveLocal('claims', state.list)
    },
    clearClaims(state) {
      state.list = []
      state.error = null
      saveLocal('claims', [])
    },
    addClaim(state, action) {
      state.list = [action.payload, ...state.list]
      saveLocal('claims', state.list)
    },
    updateClaim(state, action) {
      state.list = state.list.map((c) => (c.id === action.payload.id ? { ...c, ...action.payload } : c))
      saveLocal('claims', state.list)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClaims.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchClaims.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
        saveLocal('claims', state.list)
      })
      .addCase(fetchClaims.rejected, (state, action) => {
        state.loading = false
        state.error = action.error?.message || 'Could not load claims.'
      })
  },
})

export const { setClaims, clearClaims, addClaim, updateClaim } = claimsSlice.actions
export default claimsSlice.reducer
