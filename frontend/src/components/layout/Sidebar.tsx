import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, UserCheck, TrendingUp, ContactRound,
  CheckSquare, Activity, BarChart3, Bell, Settings, LogOut,
  X, Zap
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'

interface NavItem {
  to: string
  icon: React.ReactNode
  label: string
  roles?: string[]
}

const navItems: NavItem[] = [
  { to: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/customers', icon: <Users size={18} />, label: 'Customers' },
  { to: '/leads', icon: <UserCheck size={18} />, label: 'Leads' },
  { to: '/deals', icon: <TrendingUp size={18} />, label: 'Deals' },
  { to: '/contacts', icon: <ContactRound size={18} />, label: 'Contacts' },
  { to: '/tasks', icon: <CheckSquare size={18} />, label: 'Tasks' },
  { to: '/activities', icon: <Activity size={18} />, label: 'Activities' },
  { to: '/reports', icon: <BarChart3 size={18} />, label: 'Reports', roles: ['ADMIN', 'MANAGER'] },
  { to: '/notifications', icon: <Bell size={18} />, label: 'Notifications' },
  { to: '/admin', icon: <Settings size={18} />, label: 'Admin', roles: ['ADMIN'] },
]

interface SidebarProps {
  onClose: () => void
}

const sidebarVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05, delayChildren: 0.1 } }
}

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const { data: notifData } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: () => api.get('/notifications?limit=1&unreadOnly=true').then(r => r.data),
    refetchInterval: 30_000,
  })

  const unreadCount = notifData?.unreadCount || 0

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const filteredNav = navItems.filter(
    item => !item.roles || (user && item.roles.includes(user.role))
  )

  return (
    <div className="flex h-full flex-col bg-white/85 backdrop-blur-2xl border-r border-brand-100 relative shadow-[8px_0_30px_rgba(29,118,229,0.06)]">
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-brand-100/90 to-transparent pointer-events-none" />

      <div className="flex items-center justify-between px-5 py-5 border-b border-brand-100 relative">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-[0_12px_30px_rgba(29,118,229,0.25)] shrink-0">
            <Zap size={17} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-slate-800 text-sm tracking-tight leading-tight">NEXYRA</p>
            <p className="text-[10px] text-brand-600 font-semibold uppercase tracking-[0.22em]">CRM Platform</p>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden btn-ghost p-1.5 rounded-lg text-slate-500 hover:text-brand-700">
          <X size={16} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <motion.div
          variants={sidebarVariants}
          initial="hidden"
          animate="visible"
          className="space-y-0.5"
        >
          {filteredNav.map((item) => (
            <motion.div key={item.to} variants={itemVariants}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                onClick={() => onClose()}
                className={({ isActive }) =>
                  `sidebar-link group ${isActive ? 'active' : ''}`
                }
              >
                <span className="text-current transition-colors">{item.icon}</span>
                <span className="flex-1 font-medium">{item.label}</span>
                {item.to === '/notifications' && unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="min-w-[18px] h-[18px] px-1 bg-brand-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-neon"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.span>
                )}
              </NavLink>
            </motion.div>
          ))}
        </motion.div>
      </nav>

      <div className="px-3 py-4 border-t border-brand-100 space-y-1">
        <NavLink
          to="/profile"
          onClick={onClose}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-brand-50 transition-all duration-200 group"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-[0_8px_20px_rgba(29,118,229,0.25)] ring-2 ring-brand-100">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.role?.replace('_', ' ')}</p>
          </div>
        </NavLink>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all duration-200 font-medium"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )
}
