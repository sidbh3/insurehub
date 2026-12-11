import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Header from './components/Header'
import Footer from './components/Footer'
import { ToastProvider } from './components/Toast'
import Home from './pages/Home'
import Quote from './pages/Quote'
import Compare from './pages/Compare'
import { Login, Register, ForgotPassword } from './pages/Auth'
import CustomerDashboard from './pages/CustomerDashboard'
import AdminDashboard from './pages/AdminDashboard'
import AgentDashboard from './pages/AgentDashboard'
import Purchase from './pages/Purchase'
import ClaimForm from './pages/ClaimForm'
import About from './pages/About'
import Contact from './pages/Contact'
import Help from './pages/Help'
import ChatbotWidget from './components/ChatbotWidget'
import NotFound from './pages/NotFound'

function ProtectedRoute({ roles }) {
  const { isAuthenticated, user } = useSelector((s) => s.auth)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user?.role)) {
    const fallback = user?.role === 'admin' ? '/admin' : user?.role === 'agent' ? '/agent' : '/dashboard'
    return <Navigate to={fallback} replace />
  }
  return <Outlet />
}

function PublicOnly({ children }) {
  const { isAuthenticated, user } = useSelector((s) => s.auth)
  if (isAuthenticated) {
    const path = user?.role === 'admin' ? '/admin' : user?.role === 'agent' ? '/agent' : '/dashboard'
    return <Navigate to={path} replace />
  }
  return children
}

function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/quote/:category" element={<Quote />} />
            <Route path="/quote" element={<Navigate to="/quote/health" replace />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/plans" element={<Compare />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/help" element={<Help />} />

            <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
            <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
            <Route path="/forgot-password" element={<PublicOnly><ForgotPassword /></PublicOnly>} />

            <Route element={<ProtectedRoute roles={['customer', 'admin', 'agent']} />}>
              <Route path="/purchase/:planId" element={<Purchase />} />
              <Route path="/claim/new" element={<ClaimForm />} />
            </Route>
            <Route element={<ProtectedRoute roles={['customer']} />}>
              <Route path="/dashboard" element={<CustomerDashboard />} />
            </Route>
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
            <Route element={<ProtectedRoute roles={['agent']} />}>
              <Route path="/agent" element={<AgentDashboard />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
