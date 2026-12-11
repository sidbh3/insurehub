import { Link } from 'react-router-dom'
import { ShieldCheck, Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-brand-navy text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Insure<span className="text-sky-400">Hub</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Compare and buy insurance online — health, motor, life, travel and business cover from trusted fictional providers. Simple, transparent and fast.
            </p>
            <div className="mt-4 flex gap-3">
              {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
                <a key={i} href="#" onClick={(e) => e.preventDefault()} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-300 transition hover:bg-blue-600 hover:text-white" aria-label="Social link">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Insurance</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/quote/health" className="hover:text-white">Health Insurance</Link></li>
              <li><Link to="/quote/car" className="hover:text-white">Car Insurance</Link></li>
              <li><Link to="/quote/bike" className="hover:text-white">Bike Insurance</Link></li>
              <li><Link to="/quote/life" className="hover:text-white">Term Life Insurance</Link></li>
              <li><Link to="/quote/travel" className="hover:text-white">Travel Insurance</Link></li>
              <li><Link to="/quote/family-health" className="hover:text-white">Family Health Insurance</Link></li>
              <li><Link to="/quote/business" className="hover:text-white">Business Insurance</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-white">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/help" className="hover:text-white">Help & FAQ</Link></li>
              <li><Link to="/compare" className="hover:text-white">Compare Plans</Link></li>
              <li><Link to="/plans" className="hover:text-white">All Plans</Link></li>
              <li><Link to="/login" className="hover:text-white">Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Sign Up</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Get in touch</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" /> support@insurehub.in</li>
              <li className="flex items-start gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" /> 1800-123-4567 (Toll Free)</li>
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" /> Sector 62, Noida, Uttar Pradesh 201301, India</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-slate-400">
          <p>© {new Date().getFullYear()} InsureHub. All rights reserved. Demo application — all providers, plans and prices are fictional sample data, not live insurance offers.</p>
        </div>
      </div>
    </footer>
  )
}
