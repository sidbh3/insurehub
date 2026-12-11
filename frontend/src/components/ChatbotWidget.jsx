import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, X, Send, Bot, Loader2 } from 'lucide-react'
import { apiClient } from '../services/api'

const QUICK_REPLIES = [
  'Cheapest health plan',
  'How do I file a claim?',
  'How do I renew?',
  'What documents do I need?',
]

function formatReply(text) {
  return text.split('\n').map((line, i) => <span key={i} className="block">{line || ' '}</span>)
}

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! I\'m InsureBot, the InsureHub assistant. I can help with quotes, comparing plans, claims, renewals and payments — all from our sample catalogue. What would you like to know?' },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener('insurebot:open', onOpen)
    return () => window.removeEventListener('insurebot:open', onOpen)
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing, open])

  const send = async (text) => {
    const msg = (text ?? input).trim()
    if (!msg || typing) return
    setInput('')
    setMessages((m) => [...m, { from: 'user', text: msg }])
    setTyping(true)
    try {
      const res = await apiClient.chatBot(msg)
      if (res.ok) {
        const data = res.data?.data || res.data || {}
        const plans = data.plans
        let reply = data.reply || 'Sorry, I could not answer that.'
        if (plans?.length) {
          reply += '\n\n' + plans.map((p) => `• ${p.name} — ₹${Number(p.premium).toLocaleString('en-IN')}/yr, cover ₹${Number(p.coverage).toLocaleString('en-IN')}`).join('\n')
        }
        setMessages((m) => [...m, { from: 'bot', text: reply, suggestions: data.suggestions || [] }])
      } else {
        throw new Error('unreachable')
      }
    } catch {
      setMessages((m) => [...m, {
        from: 'bot',
        text: 'I\'m offline right now — the backend could not be reached. Please try again in a moment, or browse the Help page for answers.',
        offline: true,
      }])
    } finally {
      setTyping(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-[60] sm:bottom-6 sm:right-6">
      {open && (
        <div className="mb-3 flex h-[min(70vh,540px)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center gap-3 bg-brand-navy px-4 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600"><Bot className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-bold leading-tight">InsureBot</p>
              <p className="text-xs text-slate-300">Rule-based assistant · answers from the live catalogue & help centre</p>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Close chat"><X className="h-5 w-5" /></button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.from === 'user' ? 'rounded-br-sm bg-blue-600 text-white' : 'rounded-bl-sm bg-white text-slate-700 shadow-sm ring-1 ring-slate-200'}`}>
                  {formatReply(m.text)}
                  {m.offline && (
                    <Link to="/help" onClick={() => setOpen(false)} className="mt-2 block font-semibold text-blue-700 underline">Open the Help page →</Link>
                  )}
                  {m.suggestions?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.suggestions.map((s) => (
                        <button key={s} onClick={() => send(s)} className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100">{s}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" /> InsureBot is typing…
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-slate-200 bg-white px-3 py-3">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((q) => (
                <button key={q} onClick={() => send(q)} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700">{q}</button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') send() }}
                placeholder="Ask about plans, claims, renewals…"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                aria-label="Message InsureBot"
              />
              <button onClick={() => send()} disabled={!input.trim() || typing} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700 disabled:opacity-40" aria-label="Send message">
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-slate-400">InsureBot is a demo assistant — it never invents premiums or policies. Sample data only.</p>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition hover:bg-blue-700 hover:shadow-xl"
        aria-label={open ? 'Close InsureBot chat' : 'Open InsureBot chat'}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </div>
  )
}
