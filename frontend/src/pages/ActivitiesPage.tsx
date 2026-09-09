import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Activity as ActivityIcon, Phone, Mail, Calendar, Edit3, CheckSquare, Target, Loader2, ArrowRightLeft } from 'lucide-react'
import { format } from 'date-fns'
import api from '../lib/api'
import type { Activity } from '../types'
import { Link } from 'react-router-dom'

const ICONS: Record<string, React.ReactNode> = {
  CALL: <Phone size={14} />, EMAIL: <Mail size={14} />, MEETING: <Calendar size={14} />,
  NOTE: <Edit3 size={14} />, TASK: <CheckSquare size={14} />, STATUS_CHANGE: <ArrowRightLeft size={14} />,
  LEAD_CONVERTED: <Target size={14} className="text-emerald-500" />,
  DEAL_WON: <Target size={14} className="text-emerald-500" />,
  DEAL_LOST: <Target size={14} className="text-red-500" />
}

export default function ActivitiesPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useQuery({
    queryKey: ['activities', page],
    queryFn: () => api.get('/activities', { params: { page, limit: 20 } }).then(r => r.data),
    placeholderData: prev => prev,
  })

  const activities: Activity[] = data?.data ?? []
  const pagination = data?.pagination

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Activities</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Audit log of all CRM actions</p>
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-brand-500" size={32} /></div>
        ) : activities.length === 0 ? (
          <div className="text-center p-12 text-slate-400">No activities found</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {activities.map(act => (
              <div key={act.id} className="p-4 flex items-start gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0 border border-brand-100 dark:border-brand-800/50">
                  {ICONS[act.type] || <ActivityIcon size={14} />}
                </div>
                <div className="flex-1 min-w-0 pt-1">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mb-0.5">
                    {act.title}
                  </p>
                  {act.description && <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{act.description}</p>}
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-brand-600 dark:text-brand-400">{act.user?.name}</span>
                    <span>{format(new Date(act.createdAt), 'MMM d, yyyy h:mm a')}</span>
                    {act.relatedCustomer && <span>Customer: <Link to={`/customers/${act.relatedCustomer.id}`} className="hover:underline">{act.relatedCustomer.name}</Link></span>}
                    {act.relatedLead && <span>Lead: <Link to={`/leads/${act.relatedLead.id}`} className="hover:underline">{act.relatedLead.name}</Link></span>}
                    {act.relatedDeal && <span>Deal: <Link to={`/deals/${act.relatedDeal.id}`} className="hover:underline">{act.relatedDeal.name}</Link></span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary py-1.5 px-3">Prev</button>
          <span className="px-4 py-1.5 text-sm text-slate-500 font-medium bg-white dark:bg-surface-800 rounded-lg border border-slate-200 dark:border-slate-700">
            Page {page} of {pagination.pages}
          </span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= pagination.pages} className="btn-secondary py-1.5 px-3">Next</button>
        </div>
      )}
    </div>
  )
}
