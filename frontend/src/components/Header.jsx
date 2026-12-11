import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { ShieldCheck, Menu, X, LogOut, LayoutDashboard, User } from 'lucide-react'
import { logoutReal } from '../store/slices/authSlice'
import { useToast } from './Toast'

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/quote/health', label: 'Health' },
  { to: '/quote/car', label: 'Car' },
  { to: '/quote/bike', label: 'Bike' },
  { to: '/quote/life', label: 'Life' },
  { to: '/quote/travel', label: 'Travel' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/help', label: 'Help' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, user } = useSelector((s) => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { toast } = useToast()

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'agent' ? '/agent' : '/dashboard'

  const handleLogout = () => {
    dispatch(logoutReal())
    toast('Logged out successfully.', 'info')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-navy text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-brand-navy">
            Insure<span className="text-blue-600">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="btn-secondary !px-4 !py-2">
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Link>
              <span className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
                <User className="h-4 w-4" /> {user?.name || 'User'}
              </span>
              <button onClick={handleLogout} className="btn-secondary !px-3 !py-2" title="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary !px-4 !py-2">Login</Link>
              <Link to="/register" className="btn-primary !px-4 !py-2">Sign Up</Link>
            </>
          )}
        </div>

        <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 lg:hidden">
          <nav className="flex flex-col">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-3 flex gap-2">
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath} onClick={() => setOpen(false)} className="btn-navy flex-1">Dashboard</Link>
                <button onClick={handleLogout} className="btn-secondary flex-1">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary flex-1">Login</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
