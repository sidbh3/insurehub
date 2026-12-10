import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { apiClient } from '../../services/api'
import { SAMPLE_PLANS } from '../../data/samplePlans'
import { loadLocal, saveLocal } from '../../utils/auth'

export const fetchPlans = createAsyncThunk('plans/fetchPlans', async (params = {}) => {
  const plans = await apiClient.getPlans(params)
  return plans
})

const initialState = {
  plans: SAMPLE_PLANS,
  status: 'idle',
  filters: { minPremium: 0, maxPremium: 30000, coverage: 0, provider: 'All', duration: 'All', category: 'All' },
  compareIds: [],
  selectedPlan: null,
}

const plansSlice = createSlice({
  name: 'plans',
  initialState,
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload }
    },
    resetFilters(state) {
      state.filters = initialState.filters
    },
    toggleCompare(state, action) {
      const id = action.payload
      if (state.compareIds.includes(id)) {
        state.compareIds = state.compareIds.filter((x) => x !== id)
      } else if (state.compareIds.length < 3) {
        state.compareIds.push(id)
      }
    },
    clearCompare(state) {
      state.compareIds = []
    },
    setSelectedPlan(state, action) {
      state.selectedPlan = action.payload
    },
    addPlan(state, action) {
      state.plans = [action.payload, ...state.plans]
    },
    updatePlan(state, action) {
      state.plans = state.plans.map((p) => (p.id === action.payload.id ? { ...p, ...action.payload } : p))
    },
    removePlan(state, action) {
      state.plans = state.plans.filter((p) => p.id !== action.payload)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlans.pending, (state) => { state.status = 'loading' })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.status = 'succeeded'
        if (Array.isArray(action.payload) && action.payload.length) state.plans = action.payload
      })
      .addCase(fetchPlans.rejected, (state) => { state.status = 'failed' })
  },
})

export const { setFilters, resetFilters, toggleCompare, clearCompare, setSelectedPlan, addPlan, updatePlan, removePlan } = plansSlice.actions
export default plansSlice.reducer
