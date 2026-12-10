import { createSlice } from '@reduxjs/toolkit'
import { loadLocal, saveLocal } from '../../utils/auth'
import { SAMPLE_POLICIES } from '../../data/samplePlans'

const initialState = {
  list: loadLocal('policies', SAMPLE_POLICIES),
}

const policiesSlice = createSlice({
  name: 'policies',
  initialState,
  reducers: {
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
        const start = new Date(p.startDate)
        const end = new Date(p.endDate)
        const years = p.planId?.startsWith('p1') ? 1 : 1
        const newStart = end
        const newEnd = new Date(end)
        newEnd.setFullYear(newEnd.getFullYear() + (p.durationYears || 1))
        return {
          ...p,
          startDate: newStart.toISOString().slice(0, 10),
          endDate: newEnd.toISOString().slice(0, 10),
          status: 'Active',
          renewedAt: new Date().toISOString(),
        }
      })
      saveLocal('policies', state.list)
    },
  },
})

export const { addPolicy, updatePolicy, renewPolicy } = policiesSlice.actions
export default policiesSlice.reducer
