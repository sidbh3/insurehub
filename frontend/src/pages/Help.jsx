import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search, ChevronDown, HelpCircle, MessageCircle, Mail, ShoppingCart,
  FileText, CreditCard, RefreshCw, User, ShieldCheck, X,
} from 'lucide-react'
import { FAQ_CATEGORIES, FAQS } from '../data/faqData'
import EmptyState from '../components/EmptyState'

const CATEGORY_ICONS = {
  'Buying & Quotes': ShoppingCart,
  Claims: FileText,
  'Payments & Purchase': CreditCard,
  Renewals: RefreshCw,
  'My Account & Policies': User,
  'Plans & Coverage': ShieldCheck,
}

export default function Help() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [open, setOpen] = useState(-1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return FAQS.filter((f) => {
      if (category !== 'All' && f.category !== category) return false
      if (!q) return true
      return (f.q + ' ' + f.a + ' ' + f.category).toLowerCase().includes(q)
    })
  }, [query, category])

  const askBot = () => {
    window.dispatchEvent(new CustomEvent('insurebot:open'))
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-blue-700">
          <HelpCircle className="h-4 w-4" /> Help Centre
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">How can we help?</h1>
        <p className="mx-auto mt-2 max-w-xl text-slate-600">
          Search {FAQS.length} answered questions about quotes, claims, payments, renewals and your account — or ask InsureBot.
        </p>
      </div>

      <div className="relative mt-8">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(-1) }}
          placeholder="Search help — try “claim”, “renew”, “refund”, “demo account”…"
          className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-12 pr-10 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          aria-label="Search help articles"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100" aria-label="Clear search">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {['All', ...FAQ_CATEGORIES].map((c) => {
          const Icon = CATEGORY_ICONS[c]
          return (
            <button
              key={c}
              onClick={() => { setCategory(c); setOpen(-1) }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition ${category === c ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700'}`}
            >
              {Icon && <Icon className="h-4 w-4" />} {c}
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No answers found"
            description={`Nothing matches “${query}”${category !== 'All' ? ` in ${category}` : ''}. Try a different word, or ask InsureBot — it answers from the same help centre.`}
            action={<button onClick={askBot} className="btn-primary">Ask InsureBot</button>}
          />
          <p className="mt-4 text-center text-sm text-slate-500">
            Still stuck? <Link to="/contact" className="font-semibold text-blue-700 hover:underline">Contact us</Link> or browse all questions by clearing the search.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {filtered.map((f) => {
            const idx = FAQS.indexOf(f)
            return (
              <div key={idx} className="card overflow-hidden">
                <button onClick={() => setOpen(open === idx ? -1 : idx)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
                  <span>
                    <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-blue-600">{f.category}</span>
                    <span className="font-semibold text-brand-navy">{f.q}</span>
                  </span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition ${open === idx ? 'rotate-180' : ''}`} />
                </button>
                {open === idx && <p className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">{f.a}</p>}
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        <div className="card p-6">
          <MessageCircle className="h-8 w-8 text-blue-600" />
          <h2 className="mt-3 text-lg font-bold text-brand-navy">Still stuck? Ask InsureBot</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            InsureBot answers instantly from the live plan catalogue and this help centre — cheapest plan in any category, how to file a claim, renewals and more. It is a rule-based assistant, not a live person.
          </p>
          <button onClick={askBot} className="btn-primary mt-4">Chat with InsureBot</button>
        </div>
        <div className="card p-6">
          <Mail className="h-8 w-8 text-blue-600" />
          <h2 className="mt-3 text-lg font-bold text-brand-navy">Write to us</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            Prefer email? Send your question to support@insurehub.in (a demo address) or use the contact form — include your policy or claim number if you have one.
          </p>
          <Link to="/contact" className="btn-secondary mt-4 inline-flex">Go to Contact page</Link>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-slate-400">
        InsureHub is a demo marketplace — all providers, plans and prices are fictional sample data, not live insurance offers.
      </p>
    </div>
  )
}
