import { Menu, Bell, Search, Sun, Moon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useQuery } from '@tanstack/react-query'
import api from '../../lib/api'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const { data: notifData } = useQuery({
    queryKey: ['notifications-count'],
    queryFn: () => api.get('/notifications?limit=1&unreadOnly=true').then(r => r.data),
    refetchInterval: 30_000,
  })
  const unreadCount = notifData?.unreadCount || 0

  useEffect(() => {
    if (dark) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [dark])

  return (
    <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-brand-100 flex items-center px-4 gap-3 shrink-0 sticky top-0 z-10 shadow-[0_6px_18px_rgba(29,118,229,0.04)]">
      <button
        onClick={onMenuClick}
        className="btn-ghost p-2 rounded-xl lg:hidden text-slate-600 hover:text-brand-700"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1 max-w-sm hidden sm:flex items-center gap-2 bg-brand-50 border border-brand-100 rounded-xl px-3 py-2 transition-all duration-200 hover:border-brand-200 focus-within:border-brand-300 focus-within:bg-brand-50/80">
        <Search size={15} className="text-slate-500 shrink-0" />
        <input
          placeholder="Search customers, leads, deals…"
          className="bg-transparent text-sm text-slate-700 placeholder-slate-500 outline-none flex-1 w-full"
        />
        <kbd className="text-[10px] text-slate-600 bg-white px-1.5 py-0.5 rounded border border-brand-100 hidden md:block font-sans">⌘K</kbd>
      </div>

      <div className="flex items-center gap-1 ml-auto">
        <button
          onClick={() => setDark(d => !d)}
          className="btn-ghost p-2 rounded-xl text-slate-600 hover:text-brand-700 transition-all"
          aria-label="Toggle theme"
        >
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button
          onClick={() => navigate('/notifications')}
          className="btn-ghost p-2 rounded-xl relative text-slate-600 hover:text-brand-700 transition-all"
          aria-label="Notifications"
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
          )}
        </button>

        <div className="w-px h-6 bg-brand-100 mx-1" />

        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-brand-50 transition-all duration-200 group"
          aria-label="Profile"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-xs font-bold ring-2 ring-brand-100 group-hover:ring-brand-200 transition-all shadow-[0_8px_20px_rgba(29,118,229,0.2)]">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-medium text-slate-700 group-hover:text-brand-700 transition-colors hidden md:block">
            {user?.name?.split(' ')[0]}
          </span>
        </button>
      </div>
    </header>
  )
}
