import { useForm } from 'react-hook-form'
import { Mail, Phone, MapPin, Clock } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function Contact() {
  const { toast } = useToast()
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const submit = () => {
    toast('Message sent! Our team will get back to you within 24 hours (demo — no email was actually sent).')
    reset()
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy">Contact Us</h1>
        <p className="mx-auto mt-2 max-w-xl text-slate-500">Questions about a plan, a claim or your policy? Reach out — we're happy to help.</p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4">
          {[
            { icon: Mail, title: 'Email us', lines: ['support@insurehub.in', 'claims@insurehub.in'] },
            { icon: Phone, title: 'Call us', lines: ['1800-123-4567 (Toll Free)', 'Mon–Sat, 9:00 AM – 7:00 PM IST'] },
            { icon: MapPin, title: 'Visit us', lines: ['Sector 62, Noida,', 'Uttar Pradesh 201301, India'] },
            { icon: Clock, title: 'Working hours', lines: ['Monday – Saturday', '9:00 AM – 7:00 PM IST'] },
          ].map((c) => (
            <div key={c.title} className="card flex gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><c.icon className="h-5 w-5" /></span>
              <div>
                <h3 className="font-bold text-brand-navy">{c.title}</h3>
                {c.lines.map((l) => <p key={l} className="text-sm text-slate-500">{l}</p>)}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(submit)} className="card space-y-4 p-6 sm:p-8">
          <h2 className="text-lg font-bold text-brand-navy">Send us a message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Full name</label>
              <input className="input" placeholder="Your name" {...register('name', { required: 'Name is required' })} />
              {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" placeholder="you@example.com" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
              {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Mobile (optional)</label>
              <input className="input" placeholder="10-digit mobile number" {...register('phone', { pattern: { value: /^[6-9]\d{9}$/, message: 'Enter a valid 10-digit mobile number' } })} />
              {errors.phone && <p className="mt-1 text-xs font-medium text-red-600">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="label">Topic</label>
              <select className="input" {...register('topic')}>
                <option>General enquiry</option><option>Plan & quotes</option><option>Claim support</option><option>Renewal</option><option>Feedback</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Message</label>
              <textarea rows="5" className="input" placeholder="How can we help?" {...register('message', { required: 'Message is required', minLength: { value: 10, message: 'Please write at least 10 characters' } })} />
              {errors.message && <p className="mt-1 text-xs font-medium text-red-600">{errors.message.message}</p>}
            </div>
          </div>
          <button type="submit" className="btn-primary w-full !py-3">Send Message</button>
          <p className="text-center text-xs text-slate-400">Demo form — messages are not actually sent anywhere.</p>
        </form>
      </div>
    </div>
  )
}
