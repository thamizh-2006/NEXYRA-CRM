import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UserPlus, Loader2, Mail, Lock, User, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import api from '../../lib/api'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await api.post('/auth/register', { name, email, password })
      const { user, token } = response.data.data
      setAuth(user, token)
      toast.success('Account created successfully!')
      navigate('/')
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.response?.data?.error || 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(96,165,250,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(191,219,254,0.24),_transparent_26%),linear-gradient(180deg,#f4f9ff_0%,#edf4ff_100%)]">
      <div className="absolute top-[-18%] right-[-10%] w-[45%] h-[45%] bg-brand-200/50 blur-[120px] rounded-full animate-float pointer-events-none" />
      <div className="absolute bottom-[-18%] left-[-10%] w-[45%] h-[45%] bg-sky-200/40 blur-[120px] rounded-full animate-float pointer-events-none" style={{ animationDelay: '2s' }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[1000px] flex rounded-[30px] overflow-hidden shadow-[0_30px_80px_rgba(29,118,229,0.12)] border border-white/60 bg-white/65 backdrop-blur-2xl m-4 relative z-10 flex-row-reverse"
      >
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-600 via-brand-500 to-blue-500 p-12 flex-col justify-between border-l border-brand-100 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.25),_transparent_35%)]" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center justify-center shadow-[0_10px_25px_rgba(255,255,255,0.12)]">
                <ShieldCheck className="text-white" size={24} />
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">
                NEXYRA <span className="text-brand-50">CRM</span>
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-4xl font-bold text-white leading-tight mb-6"
            >
              Start Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-50 to-sky-100">Journey Today.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="text-blue-50 text-lg max-w-md"
            >
              Join the platform that is redefining how modern sales teams manage their pipeline and close deals.
            </motion.p>
          </div>
        </div>

        <div className="w-full lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-center relative bg-white/30 backdrop-blur-xl">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-[0_10px_25px_rgba(29,118,229,0.22)]">
              <ShieldCheck className="text-white" size={18} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-700">
              NEXYRA <span className="text-brand-600">CRM</span>
            </span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Create Account</h2>
            <p className="text-slate-500">Get started with your free account today.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div className="space-y-1">
              <label className="label text-xs uppercase tracking-wider text-slate-500">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input pl-11 py-3 bg-white/80 border-brand-100"
                  placeholder="John Doe"
                />
              </div>
            </div>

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
              <label className="label text-xs uppercase tracking-wider text-slate-500">Password</label>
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
                  minLength={8}
                />
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full py-3.5 text-base mt-4">
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <UserPlus size={20} />}
              Create Account
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700 hover:underline transition-all">
              Sign in instead
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
