import { useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { Check, ChevronLeft, ChevronRight, CreditCard, FileText, ShieldCheck, Upload, BadgeCheck, Download, PartyPopper } from 'lucide-react'
import { planById, providerByName } from '../data/samplePlans'
import { formatINR, formatINRCompact, formatDate } from '../utils/format'
import { addPolicy } from '../store/slices/policiesSlice'
import { apiClient, normalizePolicy } from '../services/api'
import { downloadPolicyPdf } from '../utils/pdf'
import { useToast } from '../components/Toast'
import EmptyState from '../components/EmptyState'

const STEPS = ['Select Plan', 'Application', 'Documents', 'Review', 'Payment']

export default function Purchase() {
  const { planId } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { toast } = useToast()
  const { user, isAuthenticated } = useSelector((s) => s.auth)
  const [step, setStep] = useState(1)
  const [docs, setDocs] = useState([])
  const [paying, setPaying] = useState(false)
  const [createdPolicy, setCreatedPolicy] = useState(null)
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { fullName: user?.name || '', email: user?.email || '', phone: user?.phone || '' },
  })
  const formValues = watch()

  const plan = planById(planId)
  const provider = plan ? providerByName(plan.provider) : null

  const gst = useMemo(() => (plan ? Math.round(plan.premium * 0.18) : 0), [plan])
  const total = useMemo(() => (plan ? plan.premium + gst : 0), [plan, gst])

  if (!plan) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <EmptyState
          title="Plan not found"
          description="This plan doesn't exist in the sample catalogue. Browse all plans to pick another one."
          action={<Link to="/plans" className="btn-primary">Browse All Plans</Link>}
        />
      </div>
    )
  }

  const next = () => setStep((s) => Math.min(s + 1, 5))
  const back = () => setStep((s) => Math.max(s - 1, 1))

  const onApplicationSubmit = () => next()

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []).map((f) => f.name)
    setDocs((d) => [...d, ...files])
    if (files.length) toast(`${files.length} document(s) attached (names stored in demo).`)
  }

  const handlePayment = async () => {
    if (!isAuthenticated) {
      toast('Please sign in to buy a policy — your policy is saved to your account.', 'error')
      navigate('/login')
      return
    }
    setPaying(true)
    try {
      // Test-mode payment first (Razorpay stub — no real charge).
      const payRes = await apiClient.post('/payments', { amount: total, method: 'razorpay' })
      if (!payRes.ok) {
        toast(payRes.error || 'Test payment could not be started.', 'error')
        setPaying(false)
        return
      }
      const order = payRes.data?.order || {}
      const verifyRes = await apiClient.post('/payments/verify', {
        razorpay_order_id: order.id,
        razorpay_payment_id: `pay_test_${Date.now().toString(36)}`,
        paymentId: payRes.data?.data?.id,
      })
      if (!verifyRes.ok) {
        toast(verifyRes.error || 'Test payment verification failed.', 'error')
        setPaying(false)
        return
      }
      // Only after the payment verifies does the policy exist.
      const policyRes = await apiClient.post('/policies', {
        planId: plan.id,
        premium: plan.premium,
        coverage: plan.coverage,
        startDate: new Date().toISOString().slice(0, 10),
        paymentId: payRes.data?.data?.id,
      })
      if (!policyRes.ok) {
        toast(policyRes.error || 'Payment went through but the policy could not be created. Contact support with your payment reference.', 'error')
        setPaying(false)
        return
      }
      const policy = normalizePolicy(policyRes.data?.data || policyRes.data)
      // Keep the catalogue details the API does not return.
      policy.provider = plan.provider
      policy.category = plan.category
      policy.holderName = formValues.fullName || user?.name || ''
      policy.paymentRef = order.id || ''
      dispatch(addPolicy(policy))
      setCreatedPolicy(policy)
      setStep(6)
      toast('Payment successful (TEST MODE). Your sample policy is ready!')
    } catch {
      toast('Something went wrong with the test payment. No policy was created.', 'error')
    } finally {
      setPaying(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy">Buy {plan.name}</h1>
      <p className="mt-1 text-slate-500">{plan.provider} • {formatINR(plan.premium)}/year • Coverage {formatINRCompact(plan.coverage)}</p>

      {/* Stepper */}
      <div className="mt-8 flex items-center justify-between overflow-x-auto">
        {STEPS.map((label, i) => (
          <div key={label} className="flex min-w-0 flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                step > i + 1 ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}>
                {step > i + 1 ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={`mt-1.5 whitespace-nowrap text-[11px] font-medium ${step === i + 1 ? 'text-blue-700' : 'text-slate-500'}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`mx-2 mb-5 h-0.5 flex-1 ${step > i + 1 ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          {step === 1 && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-brand-navy">Selected plan</h2>
              <div className="mt-4 flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold text-white" style={{ backgroundColor: provider.color }}>{provider.initials}</span>
                <div>
                  <p className="font-bold text-brand-navy">{plan.name}</p>
                  <p className="text-sm text-slate-500">{plan.provider}</p>
                  <ul className="mt-2 space-y-1">
                    {plan.benefits.map((b, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-sm text-slate-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{b}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <span className="badge-sample mt-4">Sample data — not a live offer</span>
              <div className="mt-6 flex justify-between gap-3">
                <Link to="/compare" className="btn-secondary">Change Plan</Link>
                <button onClick={next} className="btn-primary">Continue <ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleSubmit(onApplicationSubmit)} className="card p-6">
              <h2 className="text-lg font-bold text-brand-navy">Application details</h2>
              {!isAuthenticated && (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                  You're checking out as a guest. <Link to="/login" className="font-semibold underline">Sign in</Link> to save this policy to your dashboard.
                </p>
              )}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Full name</label>
                  <input className="input" {...register('fullName', { required: 'Full name is required' })} />
                  {errors.fullName && <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName.message}</p>}
                </div>
                <div>
                  <label className="label">Date of birth</label>
                  <input type="date" className="input" {...register('dob', { required: 'Date of birth is required' })} />
                  {errors.dob && <p className="mt-1 text-xs font-medium text-red-600">{errors.dob.message}</p>}
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
                  {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label">Mobile</label>
                  <input className="input" {...register('phone', { required: 'Mobile is required', pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit mobile number' } })} />
                  {errors.phone && <p className="mt-1 text-xs font-medium text-red-600">{errors.phone.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Address</label>
                  <input className="input" placeholder="House no, street, area" {...register('address', { required: 'Address is required' })} />
                  {errors.address && <p className="mt-1 text-xs font-medium text-red-600">{errors.address.message}</p>}
                </div>
                <div>
                  <label className="label">City</label>
                  <input className="input" {...register('city', { required: 'City is required' })} />
                  {errors.city && <p className="mt-1 text-xs font-medium text-red-600">{errors.city.message}</p>}
                </div>
                <div>
                  <label className="label">PIN code</label>
                  <input className="input" placeholder="6-digit PIN" {...register('pincode', { required: 'PIN code is required', pattern: { value: /^\d{6}$/, message: 'Enter a valid 6-digit PIN code' } })} />
                  {errors.pincode && <p className="mt-1 text-xs font-medium text-red-600">{errors.pincode.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Nominee name</label>
                  <input className="input" placeholder="Person who receives the benefit" {...register('nominee', { required: 'Nominee is required' })} />
                  {errors.nominee && <p className="mt-1 text-xs font-medium text-red-600">{errors.nominee.message}</p>}
                </div>
              </div>
              <div className="mt-6 flex justify-between gap-3">
                <button type="button" onClick={back} className="btn-secondary"><ChevronLeft className="h-4 w-4" /> Back</button>
                <button type="submit" className="btn-primary">Continue <ChevronRight className="h-4 w-4" /></button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-brand-navy">Upload documents</h2>
              <p className="mt-1 text-sm text-slate-500">ID proof, address proof and a photograph. Files are not uploaded to any server in demo mode — only file names are stored.</p>
              <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-blue-400 hover:bg-blue-50">
                <Upload className="h-8 w-8 text-blue-600" />
                <span className="mt-2 font-semibold text-slate-700">Click to choose files</span>
                <span className="text-xs text-slate-400">PDF, JPG or PNG — up to 5 files</span>
                <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={handleFiles} />
              </label>
              {docs.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {docs.map((d, i) => (
                    <li key={i} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                      <FileText className="h-4 w-4 text-blue-600" /> {d}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-6 flex justify-between gap-3">
                <button onClick={back} className="btn-secondary"><ChevronLeft className="h-4 w-4" /> Back</button>
                <button onClick={next} className="btn-primary">Continue <ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-brand-navy">Review your application</h2>
              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <div className="flex justify-between py-2.5"><dt className="text-slate-500">Plan</dt><dd className="font-semibold">{plan.name}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-slate-500">Provider</dt><dd className="font-semibold">{plan.provider}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-slate-500">Applicant</dt><dd className="font-semibold">{formValues.fullName}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-slate-500">Email</dt><dd className="font-semibold">{formValues.email}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-slate-500">Mobile</dt><dd className="font-semibold">{formValues.phone}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-slate-500">Nominee</dt><dd className="font-semibold">{formValues.nominee}</dd></div>
                <div className="flex justify-between py-2.5"><dt className="text-slate-500">Documents</dt><dd className="font-semibold">{docs.length ? `${docs.length} file(s)` : 'None attached'}</dd></div>
              </dl>
              <div className="mt-6 flex justify-between gap-3">
                <button onClick={back} className="btn-secondary"><ChevronLeft className="h-4 w-4" /> Back</button>
                <button onClick={next} className="btn-primary">Proceed to Payment <ChevronRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-brand-navy"><CreditCard className="h-5 w-5 text-blue-600" /> Payment</h2>
              <div className="mt-4 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                Razorpay TEST MODE — no real payment. No money will be charged and no real card is needed.
              </div>
              <div className="mt-5 space-y-3">
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-300 px-4 py-3 hover:border-blue-500">
                  <input type="radio" name="pay" defaultChecked className="h-4 w-4 accent-blue-600" />
                  <span className="text-sm font-semibold">UPI (test) — pay via any UPI ID</span>
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-300 px-4 py-3 hover:border-blue-500">
                  <input type="radio" name="pay" className="h-4 w-4 accent-blue-600" />
                  <span className="text-sm font-semibold">Card (test) — 4111 1111 1111 1111</span>
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-300 px-4 py-3 hover:border-blue-500">
                  <input type="radio" name="pay" className="h-4 w-4 accent-blue-600" />
                  <span className="text-sm font-semibold">NetBanking (test)</span>
                </label>
              </div>
              <div className="mt-6 flex justify-between gap-3">
                <button onClick={back} className="btn-secondary" disabled={paying}><ChevronLeft className="h-4 w-4" /> Back</button>
                <button onClick={handlePayment} disabled={paying} className="btn-primary flex-1 !py-3">
                  {paying ? 'Processing test payment…' : `Pay ${formatINR(total)} (TEST MODE)`}
                </button>
              </div>
            </div>
          )}

          {step === 6 && createdPolicy && (
            <div className="card p-8 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><PartyPopper className="h-8 w-8" /></span>
              <h2 className="mt-4 text-2xl font-extrabold text-brand-navy">Policy purchased successfully!</h2>
              <p className="mt-2 text-sm text-slate-500">
                Your sample policy <strong className="text-slate-700">{createdPolicy.policyNo}</strong> is active from {formatDate(createdPolicy.startDate)} to {formatDate(createdPolicy.endDate)}.
              </p>
              <p className="mt-2 inline-block rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                SAMPLE / DEMO POLICY — NOT REAL INSURANCE
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button onClick={() => downloadPolicyPdf(createdPolicy)} className="btn-primary"><Download className="h-4 w-4" /> Download Sample Policy PDF</button>
                <button onClick={() => navigate('/dashboard')} className="btn-secondary">Go to My Dashboard</button>
              </div>
            </div>
          )}
        </div>

        {/* Summary sidebar */}
        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <h3 className="font-bold text-brand-navy">Order summary</h3>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg text-xs font-extrabold text-white" style={{ backgroundColor: provider.color }}>{provider.initials}</span>
            <div>
              <p className="text-sm font-bold text-brand-navy">{plan.name}</p>
              <p className="text-xs text-slate-500">{plan.provider}</p>
            </div>
          </div>
          <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Annual premium</dt><dd className="font-semibold">{formatINR(plan.premium)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">GST (18%)</dt><dd className="font-semibold">{formatINR(gst)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Coverage</dt><dd className="font-semibold">{formatINRCompact(plan.coverage)}</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base"><dt className="font-bold text-brand-navy">Total payable</dt><dd className="font-extrabold text-blue-700">{formatINR(total)}</dd></div>
          </dl>
          <p className="mt-4 flex items-start gap-1.5 text-xs leading-relaxed text-slate-400">
            <BadgeCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
            Sample demo checkout. No real payment is processed and no real insurance is issued.
          </p>
        </aside>
      </div>
    </div>
  )
}
