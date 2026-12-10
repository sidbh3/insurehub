import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <ShieldAlert className="h-10 w-10" />
      </span>
      <h1 className="mt-6 text-6xl font-extrabold tracking-tight text-brand-navy">404</h1>
      <h2 className="mt-2 text-xl font-bold text-slate-700">Page not found</h2>
      <p className="mt-2 max-w-md text-slate-500">
        The page you're looking for doesn't exist or was moved. Let's get you back to comparing insurance plans.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Back to Home</Link>
        <Link to="/compare" className="btn-secondary">Compare Plans</Link>
      </div>
    </div>
  )
}
