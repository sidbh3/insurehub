import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { ShieldCheck, Eye, EyeOff, Zap } from 'lucide-react'
import { loginReal, registerReal, clearError } from '../store/slices/authSlice'
import { apiClient } from '../services/api'
import { useToast } from '../components/Toast'

const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'demo@insurehub.in', password: 'Demo1234' },
  { label: 'Admin', email: 'admin@insurehub.in', password: 'Admin1234' },
  { label: 'Agent', email: 'agent@insurehub.in', password: 'Agent1234' },
]

function rolePath(role) {
  return role === 'admin' ? '/admin' : role === 'agent' ? '/agent' : '/dashboard'
}

export function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { toast } = useToast()
  const error = useSelector((s) => s.auth.error)
  const [showPw, setShowPw] = useState(false)
  const { register, handleSubmit, setValue, formState: { errors } } = useForm()

  const submit = async (data) => {
    const res = await dispatch(loginReal(data.email, data.password))
    if (res.ok) {
      if (res.offlineDemo) toast('Backend unreachable — demo offline mode. Sign in again once the API is back for your real account.', 'info')
      else toast(`Welcome back! Signed in as ${res.role}.`)
      navigate(rolePath(res.role), { replace: true })
    }
  }

  const fillDemo = (acc) => {
    setValue('email', acc.email)
    setValue('password', acc.password)
    dispatch(clearError())
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="card p-7">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-navy text-white"><ShieldCheck className="h-6 w-6" /></span>
          <h1 className="mt-4 text-2xl font-extrabold text-brand-navy">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to your InsureHub account</p>
        </div>
        <form onSubmit={handleSubmit(submit)} className="mt-6 space-y-4">
          <div>
            <label className="label">Email address</label>
            <input type="email" className="input" placeholder="you@example.com" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
            {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} className="input pr-11" placeholder="••••••••" {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600" aria-label="Toggle password visibility">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>}
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">{error}</p>}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-slate-600"><input type="checkbox" className="h-4 w-4 accent-blue-600" defaultChecked /> Remember me</label>
            <Link to="/forgot-password" className="font-semibold text-blue-600 hover:underline">Forgot password?</Link>
          </div>
          <button type="submit" className="btn-primary w-full !py-3">Sign In</button>
        </form>

        <div className="mt-6 rounded-xl bg-slate-50 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500"><Zap className="h-3.5 w-3.5 text-amber-500" /> One-click demo login (via the real API)</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button key={acc.label} type="button" onClick={() => fillDemo(acc)} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700">
                {acc.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            Customer: demo@insurehub.in / Demo1234 • Admin: admin@insurehub.in / Admin1234 • Agent: agent@insurehub.in / Agent1234
          </p>
        </div>

        <p className="mt-5 text-center text-sm text-slate-500">
          New to InsureHub? <Link to="/register" className="font-semibold text-blue-600 hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  )
}

export function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { toast } = useToast()
  const error = useSelector((s) => s.auth.error)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const password = watch('password')

  const submit = async (data) => {
    const res = await dispatch(registerReal({ name: data.name, email: data.email, phone: data.phone, password: data.password }))
    if (res.ok) {
      toast(`Account created for ${data.name}. Welcome to InsureHub!`)
      navigate('/dashboard', { replace: true })
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="card p-7">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-navy text-white"><ShieldCheck className="h-6 w-6" /></span>
          <h1 className="mt-4 text-2xl font-extrabold text-brand-navy">Create your account</h1>
          <p className="mt-1 text-sm text-slate-500">Buy policies, track claims and manage renewals</p>
        </div>
        <form onSubmit={handleSubmit(submit)} className="mt-6 space-y-4">
          <div>
            <label className="label">Full name</label>
            <input className="input" placeholder="e.g. Aarav Sharma" {...register('name', { required: 'Full name is required' })} />
            {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email address</label>
            <input type="email" className="input" placeholder="you@example.com" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
            {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Mobile number</label>
            <input className="input" placeholder="10-digit mobile number" {...register('phone', { required: 'Mobile is required', pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit Indian mobile number' } })} />
            {errors.phone && <p className="mt-1 text-xs font-medium text-red-600">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" placeholder="At least 6 characters" {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'At least 6 characters' } })} />
            {errors.password && <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>}
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input type="password" className="input" placeholder="Repeat your password" {...register('confirmPassword', { required: 'Please confirm your password', validate: (v) => v === password || 'Passwords do not match' })} />
            {errors.confirmPassword && <p className="mt-1 text-xs font-medium text-red-600">{errors.confirmPassword.message}</p>}
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">{error}</p>}
          <button type="submit" className="btn-primary w-full !py-3">Create Account</button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="font-semibold text-blue-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

export function ForgotPassword() {
  const { toast } = useToast()
  const navigate = useNavigate()
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const submit = async (data) => {
    const res = await apiClient.post('/auth/forgot-password', { email: data.email })
    setSent(true)
    if (res.ok) toast('If an account exists for that email, a reset link has been sent.')
    else toast(res.error || 'Could not reach the server. Please try again later.', 'error')
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="card p-7">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-navy text-white"><ShieldCheck className="h-6 w-6" /></span>
          <h1 className="mt-4 text-2xl font-extrabold text-brand-navy">Forgot password?</h1>
          <p className="mt-1 text-sm text-slate-500">Enter your email and we'll send you a reset link.</p>
        </div>
        {sent ? (
          <div className="mt-6 rounded-xl bg-emerald-50 p-5 text-center">
            <p className="font-semibold text-emerald-700">Check your inbox</p>
            <p className="mt-1 text-sm text-emerald-600">If an account exists for that email, a reset link has been sent.</p>
            <button onClick={() => navigate('/login')} className="btn-primary mt-4 w-full">Back to Login</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(submit)} className="mt-6 space-y-4">
            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" placeholder="you@example.com" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
              {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>}
            </div>
            <button type="submit" className="btn-primary w-full !py-3">Send Reset Link</button>
          </form>
        )}
        <p className="mt-5 text-center text-sm text-slate-500">
          Remembered your password? <Link to="/login" className="font-semibold text-blue-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
