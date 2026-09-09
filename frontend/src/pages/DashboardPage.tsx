import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  Users, TrendingUp, UserCheck, DollarSign, Target, CheckSquare,
  AlertCircle, ArrowUpRight, ArrowDownRight, Activity, Calendar,
  BarChart2, ChevronRight, BriefcaseBusiness, ShieldCheck, Sparkles
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import api from '../lib/api'
import type { DashboardData } from '../types'
import { formatDistanceToNow, format, isPast } from 'date-fns'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

const STAGE_COLORS: Record<string, string> = {
  NEW: '#8b5cf6', QUALIFIED: '#6d28d9', PROPOSAL: '#f59e0b',
  NEGOTIATION: '#3b82f6', WON: '#10b981', LOST: '#ef4444',
}
const STATUS_COLORS: Record<string, string> = {
  NEW: '#8b5cf6', CONTACTED: '#3b82f6', QUALIFIED: '#6d28d9',
  PROPOSAL: '#f59e0b', CONVERTED: '#10b981', LOST: '#ef4444',
}

const TOOLTIP_STYLE = {
  background: 'rgba(255,255,255,0.9)',
  border: '1px solid rgba(148,163,184,0.2)',
  borderRadius: 12,
  color: '#0f172a',
  fontSize: 12,
  backdropFilter: 'blur(8px)',
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.1 }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } }
}

function StatCard({ label, value, icon, sub, trend, color = 'brand' }: {
  label: string; value: string | number; icon: React.ReactNode
  sub?: string; trend?: number; color?: string
}) {
  const colorMap: Record<string, { bg: string; shadow: string; glow: string }> = {
    brand:  { bg: 'from-brand-500 to-brand-700', shadow: 'shadow-brand-500/25', glow: 'rgba(29,118,229,0.12)' },
    green:  { bg: 'from-emerald-500 to-emerald-700', shadow: 'shadow-emerald-500/25', glow: 'rgba(16,185,129,0.12)' },
    amber:  { bg: 'from-amber-500 to-amber-600', shadow: 'shadow-amber-500/25', glow: 'rgba(245,158,11,0.12)' },
    red:    { bg: 'from-red-500 to-red-700', shadow: 'shadow-red-500/25', glow: 'rgba(239,68,68,0.12)' },
    violet: { bg: 'from-violet-500 to-violet-700', shadow: 'shadow-violet-500/25', glow: 'rgba(139,92,246,0.12)' },
    blue:   { bg: 'from-blue-500 to-blue-700', shadow: 'shadow-blue-500/25', glow: 'rgba(59,130,246,0.12)' },
  }
  const c = colorMap[color] || colorMap.brand
  return (
    <motion.div variants={itemVariants} className="stat-card group cursor-default hover:border-brand-200 hover:-translate-y-1">
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
        style={{ background: `radial-gradient(circle at top left, ${c.glow} 0%, transparent 60%)` }}
      />
      <div className="flex items-start justify-between relative">
        <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${c.bg} flex items-center justify-center text-white shadow-lg ${c.shadow} shrink-0`}>
          {icon}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${
            trend >= 0
              ? 'text-emerald-600 bg-emerald-50 border border-emerald-200'
              : 'text-red-600 bg-red-50 border border-red-200'
          }`}>
            {trend >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="relative">
        <p className="text-2xl font-bold text-slate-800 tracking-tight">{value}</p>
        <p className="text-sm text-slate-600 font-medium">{label}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  )
}

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} />
}

function RoleHero({ role }: { role: string }) {
  const titles = {
    ADMIN: 'Platform overview',
    MANAGER: 'Team performance overview',
    SALES_REP: 'My pipeline snapshot',
  }

  const descriptions = {
    ADMIN: 'Monitor system health, revenue, and team productivity across every workflow.',
    MANAGER: 'Track team momentum, deal quality, and pipeline health in real time.',
    SALES_REP: 'Focus on active opportunities, follow-ups, and your next best move.',
  }

  return (
    <div className="card p-5 bg-gradient-to-r from-brand-50 via-white to-sky-50 border-brand-200">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-brand-600 font-semibold">{role}</p>
          <h1 className="text-3xl font-bold text-slate-800 mt-1">{titles[role as keyof typeof titles] || 'Dashboard'}</h1>
          <p className="text-slate-500 text-sm mt-1">{descriptions[role as keyof typeof descriptions] || 'Welcome back.'}</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/90 border border-brand-200 px-3 py-2 text-sm text-brand-700 shadow-[0_12px_28px_rgba(29,118,229,0.08)]">
          <Sparkles size={16} />
          Salesforce-style CRM
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const role = user?.role ?? 'SALES_REP'

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get<{ success: boolean; data: DashboardData }>('/dashboard/stats').then(r => r.data.data),
  })

  const { data: revenueChart } = useQuery({
    queryKey: ['revenue-chart'],
    queryFn: () => api.get('/dashboard/revenue-chart').then(r => r.data.data),
  })

  const { data: leadsChart } = useQuery({
    queryKey: ['leads-chart'],
    queryFn: () => api.get('/dashboard/leads-chart').then(r => r.data.data),
  })

  const { data: dealsChart } = useQuery({
    queryKey: ['deals-chart'],
    queryFn: () => api.get('/dashboard/deals-chart').then(r => r.data.data),
  })

  const stats = dashData?.stats

  const adminCards = [
    <StatCard key="customers" label="Total Customers" value={stats?.totalCustomers ?? 0} icon={<Users size={20} />} sub={`+${stats?.newCustomersThisMonth} this month`} trend={stats?.customerGrowth} color="brand" />,
    <StatCard key="leads" label="Total Leads" value={stats?.totalLeads ?? 0} icon={<UserCheck size={20} />} sub={`+${stats?.newLeadsThisMonth} this month`} color="violet" />,
    <StatCard key="deals" label="Active Deals" value={stats?.activeDeals ?? 0} icon={<TrendingUp size={20} />} color="blue" />,
    <StatCard key="revenue" label="Monthly Revenue" value={`$${((stats?.monthlyRevenue ?? 0) / 1000).toFixed(0)}K`} icon={<DollarSign size={20} />} color="green" />,
  ]

  const managerCards = [
    <StatCard key="pipeline" label="Pipeline Value" value={`$${((stats?.totalPipelineValue ?? 0) / 1000).toFixed(0)}K`} icon={<BarChart2 size={20} />} color="amber" />,
    <StatCard key="won" label="Won Deals" value={stats?.wonDeals ?? 0} icon={<Target size={20} />} color="green" />,
    <StatCard key="tasks" label="Pending Tasks" value={stats?.pendingTasks ?? 0} icon={<CheckSquare size={20} />} sub={stats?.overdueTasks ? `${stats.overdueTasks} overdue` : undefined} color={stats?.overdueTasks ? 'red' : 'brand'} />,
    <StatCard key="conversion" label="Lead Conversion" value={`${stats?.leadConversionRate ?? 0}%`} icon={<Activity size={20} />} color="brand" />,
  ]

  const salesCards = [
    <StatCard key="myDeals" label="Open Deals" value={stats?.activeDeals ?? 0} icon={<BriefcaseBusiness size={20} />} color="blue" />,
    <StatCard key="followUps" label="Pending Tasks" value={stats?.pendingTasks ?? 0} icon={<CheckSquare size={20} />} color="amber" />,
    <StatCard key="won" label="Won Deals" value={stats?.wonDeals ?? 0} icon={<Target size={20} />} color="green" />,
    <StatCard key="value" label="Pipeline Value" value={`$${((stats?.totalPipelineValue ?? 0) / 1000).toFixed(0)}K`} icon={<DollarSign size={20} />} color="brand" />,
  ]

  const roleCards = {
    ADMIN: adminCards,
    MANAGER: managerCards,
    SALES_REP: salesCards,
  }

  const focusPanels = {
    ADMIN: [
      { title: 'System health', value: '98.4%', detail: 'Platform uptime and automation stability' },
      { title: 'Team performance', value: '24%', detail: 'Higher team conversion this quarter' },
      { title: 'Automation queue', value: '12', detail: 'Rules running across sales and service flows' },
    ],
    MANAGER: [
      { title: 'Team pipeline', value: '$1.8M', detail: 'Weighted opportunities under management' },
      { title: 'Coachable deals', value: '9', detail: 'Deals needing manager support this week' },
      { title: 'Forecast confidence', value: '82%', detail: 'Quarterly revenue confidence score' },
    ],
    SALES_REP: [
      { title: 'Priority deals', value: '5', detail: 'Deals in the next 30 days' },
      { title: 'Follow-up tasks', value: '11', detail: 'Tasks due before end of week' },
      { title: 'Best next step', value: '3', detail: 'Warm opportunities requiring outreach' },
    ],
  }

  return (
    <div className="space-y-6 max-w-[1600px]">
      <RoleHero role={role} />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {isLoading ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32" />) : roleCards[role as keyof typeof roleCards]}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {(focusPanels[role as keyof typeof focusPanels] ?? []).map((item) => (
          <div key={item.title} className="card p-5 bg-gradient-to-br from-white to-brand-50/50 border-brand-100">
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-500">{item.title}</p>
            <p className="mt-3 text-2xl font-bold text-slate-800">{item.value}</p>
            <p className="mt-2 text-sm text-slate-600">{item.detail}</p>
          </div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
      >
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-slate-800">Revenue Over Time</h3>
              <p className="text-xs text-slate-500 mt-0.5">Monthly pipeline revenue</p>
            </div>
            <div className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-700">Live</div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueChart ?? []}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2f8ef7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2f8ef7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
              <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, 'Revenue']} contentStyle={TOOLTIP_STYLE} cursor={{ stroke: 'rgba(59,130,246,0.2)', strokeWidth: 1 }} />
              <Area type="monotone" dataKey="revenue" stroke="#2f8ef7" fill="url(#revGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#2f8ef7', strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <div className="mb-5">
            <h3 className="font-semibold text-slate-800">Leads by Status</h3>
            <p className="text-xs text-slate-500 mt-0.5">Distribution breakdown</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={leadsChart ?? []} dataKey="count" nameKey="status" cx="50%" cy="45%" innerRadius={55} outerRadius={80} paddingAngle={3} strokeWidth={0}>
                {(leadsChart ?? []).map((entry: { status: string }) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#2f8ef7'} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [v, 'Leads']} contentStyle={TOOLTIP_STYLE} />
              <Legend formatter={(v) => <span className="text-xs text-slate-500">{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-semibold text-slate-800">Pipeline by Stage</h3>
            <p className="text-xs text-slate-500 mt-0.5">Deal value distribution across stages</p>
          </div>
          <Link to="/deals" className="btn-ghost text-xs text-slate-600 hover:text-brand-700">
            View pipeline <ChevronRight size={14} className="inline" />
          </Link>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={dealsChart ?? []} layout="vertical" barSize={14}>
            <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <YAxis dataKey="stage" type="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={100} />
            <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, 'Value']} contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(30,64,175,0.03)' }} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {(dealsChart ?? []).map((entry: { stage: string }) => (
                <Cell key={entry.stage} fill={STAGE_COLORS[entry.stage] || '#2f8ef7'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
      >
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-slate-800">Recent Activities</h3>
              <p className="text-xs text-slate-500 mt-0.5">Latest team interactions</p>
            </div>
            <Link to="/activities" className="text-xs text-brand-600 hover:text-brand-700 font-medium transition-colors flex items-center gap-1">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {isLoading ? Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-10" />) : dashData?.recentActivities.slice(0, 8).map(act => (
              <div key={act.id} className="flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-xl bg-brand-100 border border-brand-200 flex items-center justify-center shrink-0">
                  <Activity size={13} className="text-brand-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700 truncate font-medium">{act.title}</p>
                  <p className="text-xs text-slate-500">{act.user?.name} · {formatDistanceToNow(new Date(act.createdAt), { addSuffix: true })}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-slate-800">Upcoming Tasks</h3>
              <p className="text-xs text-slate-500 mt-0.5">Priority items</p>
            </div>
            <Link to="/tasks" className="text-xs text-brand-600 hover:text-brand-700 font-medium transition-colors flex items-center gap-1">
              View all <ChevronRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {isLoading ? Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-12" />) : dashData?.upcomingTasks.length === 0 ? (
              <p className="text-sm text-slate-600 text-center py-6">No upcoming tasks 🎉</p>
            ) : dashData?.upcomingTasks.map(task => {
              const overdue = task.dueDate && isPast(new Date(task.dueDate))
              return (
                <div key={task.id} className={`flex items-start gap-3 p-3 rounded-xl border transition-colors duration-200 ${overdue ? 'bg-red-50 border-red-200' : 'bg-brand-50 border-brand-100 hover:bg-brand-100/70'}`}>
                  {overdue ? <AlertCircle size={14} className="text-red-500 mt-0.5 shrink-0" /> : <Calendar size={14} className="text-brand-600 mt-0.5 shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 truncate font-medium">{task.title}</p>
                    <p className={`text-xs mt-0.5 ${overdue ? 'text-red-600' : 'text-slate-500'}`}>
                      {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : '—'}
                      {overdue && ' · Overdue'}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

