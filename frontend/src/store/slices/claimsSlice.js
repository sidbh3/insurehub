import { createSlice } from '@reduxjs/toolkit'
import { loadLocal, saveLocal } from '../../utils/auth'
import { SAMPLE_CLAIMS } from '../../data/samplePlans'

const initialState = {
  list: loadLocal('claims', SAMPLE_CLAIMS),
}

const claimsSlice = createSlice({
  name: 'claims',
  initialState,
  reducers: {
    addClaim(state, action) {
      state.list = [action.payload, ...state.list]
      saveLocal('claims', state.list)
    },
    updateClaim(state, action) {
      state.list = state.list.map((c) => (c.id === action.payload.id ? { ...c, ...action.payload } : c))
      saveLocal('claims', state.list)
    },
  },
})

export const { addClaim, updateClaim } = claimsSlice.actions
export default claimsSlice.reducer
