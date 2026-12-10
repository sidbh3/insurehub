import { createSlice } from '@reduxjs/toolkit'
import { loadLocal, saveLocal } from '../../utils/auth'
import { SAMPLE_QUOTATIONS } from '../../data/samplePlans'

const initialState = {
  current: null, // in-progress quote form values
  category: 'health',
  step: 1,
  saved: loadLocal('quotations', SAMPLE_QUOTATIONS),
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
})

export const { setCategory, setStep, saveDraft, clearDraft, addQuotation, updateQuotation, removeQuotation } = quoteSlice.actions
export default quoteSlice.reducer
