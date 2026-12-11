import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { loadLocal, saveLocal } from '../../utils/auth'
import { apiClient } from '../../services/api'

// Discard the old seeded sample rows (q1/q2/q3) from before this fix.
const SAMPLE_IDS = new Set(['q1', 'q2', 'q3'])
function loadClean() {
  const stored = loadLocal('quotations', [])
  if (!Array.isArray(stored)) return []
  return stored.some((q) => SAMPLE_IDS.has(q?.id)) ? [] : stored
}

export const fetchQuotations = createAsyncThunk('quote/fetchQuotations', async () => {
  return apiClient.getQuotations()
})

const initialState = {
  current: null, // in-progress quote form values
  category: 'health',
  step: 1,
  saved: loadClean(),
  loading: false,
  error: null,
}

const quoteSlice = createSlice({
  name: 'quote',
  initialState,
  reducers: {
    setCategory(state, action) {
      state.category = action.payload
      state.step = 1
    },
    setStep(state, action) {
      state.step = action.payload
    },
    saveDraft(state, action) {
      state.current = { ...(state.current || {}), ...action.payload }
    },
    clearDraft(state) {
      state.current = null
      state.step = 1
    },
    setQuotations(state, action) {
      state.saved = Array.isArray(action.payload) ? action.payload : []
      state.error = null
      saveLocal('quotations', state.saved)
    },
    clearQuotations(state) {
      state.saved = []
      state.error = null
      saveLocal('quotations', [])
    },
    addQuotation(state, action) {
      state.saved = [action.payload, ...state.saved]
      saveLocal('quotations', state.saved)
    },
    updateQuotation(state, action) {
      state.saved = state.saved.map((q) => (q.id === action.payload.id ? { ...q, ...action.payload } : q))
      saveLocal('quotations', state.saved)
    },
    removeQuotation(state, action) {
      state.saved = state.saved.filter((q) => q.id !== action.payload)
      saveLocal('quotations', state.saved)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuotations.pending, (state) => { state.loading = true; state.error = null })
      .addCase(fetchQuotations.fulfilled, (state, action) => {
        state.loading = false
        state.saved = action.payload
        saveLocal('quotations', state.saved)
      })
      .addCase(fetchQuotations.rejected, (state, action) => {
        state.loading = false
        state.error = action.error?.message || 'Could not load quotations.'
      })
  },
})

export const { setCategory, setStep, saveDraft, clearDraft, setQuotations, clearQuotations, addQuotation, updateQuotation, removeQuotation } = quoteSlice.actions
export default quoteSlice.reducer
