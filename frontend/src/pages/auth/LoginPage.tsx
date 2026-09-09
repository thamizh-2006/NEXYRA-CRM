import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn, Loader2, Mail, Lock, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/api'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await api.post('/auth/login', { email, password })
      const { user, token } = response.data.data
      setAuth(user, token)
      toast.success('Welcome back!')
      navigate('/')
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Invalid credentials')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(147,197,253,0.24),_transparent_26%),linear-gradient(180deg,#f4f9ff_0%,#edf4ff_100%)]">
      <div className="absolute top-[-18%] left-[-10%] w-[45%] h-[45%] bg-brand-300/40 blur-[120px] rounded-full animate-float pointer-events-none" />
      <div className="absolute bottom-[-18%] right-[-8%] w-[45%] h-[45%] bg-blue-200/50 blur-[120px] rounded-full animate-float pointer-events-none" style={{ animationDelay: '2s' }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[980px] flex rounded-[30px] overflow-hidden shadow-[0_30px_80px_rgba(29,118,229,0.12)] border border-white/60 bg-white/65 backdrop-blur-2xl m-4 relative z-10"
      >
        <div className="hidden lg:flex lg:w-[38%] bg-gradient-to-br from-brand-600 via-brand-500 to-blue-500 p-8 flex-col justify-between border-r border-brand-100 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.2),_transparent_35%)]" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center justify-center shadow-[0_10px_25px_rgba(255,255,255,0.12)]">
                <ShieldCheck className="text-white" size={24} />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                NEXYRA <span className="text-brand-50">CRM</span>
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-bold text-white leading-tight mb-5"
            >
              Keep every customer <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-50 to-sky-100">conversation moving.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="text-blue-50 text-sm max-w-sm leading-relaxed"
            >
              Bring leads, deals, tasks, and customer health into one intelligent sales workspace.
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 space-y-3"
            >
              {[
                'Pipeline intelligence',
                'Workflow automation',
                'Unified customer records',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-xl bg-white/8 border border-white/10 px-3 py-2">
                  <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-[10px] font-bold text-white">✓</div>
                  <span className="text-blue-50 text-sm font-medium">{item}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        <div className="w-full lg:w-[62%] p-8 sm:p-12 lg:p-14 flex flex-col justify-center relative bg-white/30 backdrop-blur-xl">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-[0_10px_25px_rgba(29,118,229,0.22)]">
              <ShieldCheck className="text-white" size={18} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-700">
              NEXYRA <span className="text-brand-600">CRM</span>
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Welcome Back</h2>
            <p className="text-slate-500">Sign in to your account to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div className="space-y-1">
              <label className="label text-xs uppercase tracking-wider text-slate-500">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-11 py-3 bg-white/80 border-brand-100"
                  placeholder="you@company.com"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="label text-xs uppercase tracking-wider text-slate-500">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-brand-600 hover:text-brand-700 transition-colors">Forgot password?</Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-11 py-3 bg-white/80 border-brand-100"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3.5 text-base mt-2">
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <LogIn size={20} />}
              Sign In
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-500">
            Don’t have an account?{' '}
            <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700 hover:underline transition-all">
              Create an account
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
