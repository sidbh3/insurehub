import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Check, ChevronRight, ShieldCheck, ArrowLeft } from 'lucide-react'
import { QUOTE_FORMS } from '../components/QuoteForms'
import CategoryCards from '../components/CategoryCards'
import { CATEGORIES, categoryById, SAMPLE_PLANS } from '../data/samplePlans'
import { setCategory, saveDraft, addQuotation } from '../store/slices/quoteSlice'
import { apiClient } from '../services/api'
import { genId } from '../utils/auth'
import { useToast } from '../components/Toast'
import { formatINR } from '../utils/format'

const STEPS = ['Your details', 'Review & get quotes']

export default function Quote() {
  const { category = 'health' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { toast } = useToast()
  const draft = useSelector((s) => s.quote.current)
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState(null)

  const cat = categoryById(category)
  const Form = QUOTE_FORMS[category] || QUOTE_FORMS.health
  const prefill = location.state?.prefill || {}

  useEffect(() => {
    dispatch(setCategory(category))
    setStep(1)
    setFormData(null)
  }, [category, dispatch])

  const handleFormSubmit = (data) => {
    const merged = { ...prefill, ...data }
    setFormData(merged)
    dispatch(saveDraft({ category, ...merged }))
    setStep(2)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleGetQuotes = () => {
    const quotation = {
      id: genId('q'),
      category,
      planName: 'Best matching plans',
      premium: 0,
      coverage: Number(formData?.coverage) || 0,
      name: formData?.fullName || formData?.businessName || 'Guest',
      mobile: formData?.mobile || '',
      city: formData?.city || formData?.destination || '',
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      details: formData,
    }
    dispatch(addQuotation(quotation))
    apiClient.post('/quotations', quotation)
    toast('Quotation saved. Here are your matching plans.')
    navigate(`/compare?category=${category}`)
  }

  const matchCount = SAMPLE_PLANS.filter((p) => p.category === category).length

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-blue-600">
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>

      <div className="mt-4 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy">{cat.label} Quotes</h1>
        <p className="mx-auto mt-2 max-w-xl text-slate-500">
          Answer a few questions and compare {matchCount} sample {cat.label.toLowerCase()} plans — transparent premiums, no spam calls.
        </p>
      </div>

      {/* Progress */}
      <div className="mx-auto mt-8 flex max-w-md items-center justify-center">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                step > i + 1 ? 'bg-emerald-500 text-white' : step === i + 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}>
                {step > i + 1 ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={`mt-1.5 whitespace-nowrap text-xs font-medium ${step === i + 1 ? 'text-blue-700' : 'text-slate-500'}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`mx-3 mb-5 h-0.5 w-16 sm:w-24 ${step > i + 1 ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      {/* Category switcher */}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            to={`/quote/${c.id}`}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              c.id === category ? 'bg-brand-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {c.short}
          </Link>
        ))}
      </div>

      <div className="mx-auto mt-8 max-w-2xl">
        {step === 1 ? (
          <div className="card p-6 sm:p-8">
            <Form onSubmit={handleFormSubmit} defaultValues={{ ...draft, ...prefill }} />
            <p className="mt-4 text-center text-xs text-slate-400">
              By continuing you agree to InsureHub's demo terms. Your details are stored locally in this demo.
            </p>
          </div>
        ) : (
          <div className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-brand-navy">
              <ShieldCheck className="h-6 w-6 text-emerald-500" /> Review your details
            </h2>
            <dl className="mt-5 divide-y divide-slate-100">
              {Object.entries(formData || {}).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="font-medium capitalize text-slate-500">{k.replace(/([A-Z])/g, ' $1')}</dt>
                  <dd className="text-right font-semibold text-slate-800">
                    {k === 'coverage' ? formatINR(v) : String(v)}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary flex-1">Edit Details</button>
              <button onClick={handleGetQuotes} className="btn-primary flex-1">
                View {matchCount} Matching Plans <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-14">
        <h2 className="section-title text-center text-xl">Not sure which cover you need?</h2>
        <div className="mt-6"><CategoryCards categories={CATEGORIES} compact /></div>
      </div>
    </div>
  )
}
