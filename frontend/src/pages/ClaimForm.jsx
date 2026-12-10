import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function ClaimForm() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const policy = params.get('policy')

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-blue-600">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>
      <div className="card mt-4 p-8 text-center">
        <h1 className="text-2xl font-extrabold text-brand-navy">File a Claim</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
          Claims are filed from your dashboard, where your policies{policy ? ` (including ${policy})` : ''} are already linked to the claim form.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/dashboard?tab=claims" className="btn-primary">Go to My Claims</Link>
          <Link to="/dashboard?tab=policies" className="btn-secondary">View My Policies</Link>
        </div>
      </div>
    </div>
  )
}
