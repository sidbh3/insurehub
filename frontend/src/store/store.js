import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import quoteReducer from './slices/quoteSlice'
import plansReducer from './slices/plansSlice'
import policiesReducer from './slices/policiesSlice'
import claimsReducer from './slices/claimsSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    quote: quoteReducer,
    plans: plansReducer,
    policies: policiesReducer,
    claims: claimsReducer,
  },
})

export default store
