import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell, Check, Loader2, Target, Calendar, UserCheck, Settings } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../lib/api'
import type { Notification } from '../types'
import { Link } from 'react-router-dom'

const ICONS: Record<string, React.ReactNode> = {
  LEAD_ASSIGNED: <UserCheck size={16} className="text-brand-500" />,
  DEAL_ASSIGNED: <Target size={16} className="text-brand-500" />,
  TASK_DUE: <Calendar size={16} className="text-red-500" />,
  MEETING_APPROACHING: <Calendar size={16} className="text-amber-500" />,
  DEAL_STAGE_CHANGED: <Target size={16} className="text-emerald-500" />,
  LEAD_CONVERTED: <Target size={16} className="text-emerald-500" />,
  GENERAL: <Bell size={16} className="text-slate-500" />,
}

export default function NotificationsPage() {
  const qc = useQueryClient()

  const { data: notifs, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications', { params: { limit: 50 } }).then(r => r.data.data as Notification[]),
  })

  const markReadMutation = useMutation({
    mutationFn: (id: string) => api.put(`/notifications/${id}/read`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notifications'] }); qc.invalidateQueries({ queryKey: ['notifications-count'] }) }
  })

  const markAllReadMutation = useMutation({
    mutationFn: () => api.put('/notifications/read-all'),
    onSuccess: () => { toast.success('All marked as read'); qc.invalidateQueries({ queryKey: ['notifications'] }); qc.invalidateQueries({ queryKey: ['notifications-count'] }) }
  })

  return (
    <div className="space-y-5 animate-slide-up max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Stay updated on your CRM activity</p>
        </div>
        <button 
          onClick={() => markAllReadMutation.mutate()} 
          disabled={!notifs?.some(n => !n.isRead) || markAllReadMutation.isPending}
          className="btn-secondary"
        >
          {markAllReadMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
          Mark all as read
        </button>
      </div>

      <div className="card">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-brand-500" size={32} /></div>
        ) : notifs?.length === 0 ? (
          <div className="text-center p-16 text-slate-400">
            <Bell size={32} className="mx-auto mb-3 opacity-30" />
            <p>You're all caught up!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {notifs?.map(notif => (
              <div key={notif.id} className={`p-4 flex gap-4 transition-colors ${!notif.isRead ? 'bg-brand-50/50 dark:bg-brand-900/10' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}>
                <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700 shadow-sm">
                  {ICONS[notif.type] || <Bell size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${!notif.isRead ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                    {notif.title}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">{notif.message}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                    <span>{formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}</span>
                    {notif.link && (
                      <Link to={notif.link} className="text-brand-600 dark:text-brand-400 hover:underline">View Details</Link>
                    )}
                  </div>
                </div>
                {!notif.isRead && (
                  <button onClick={() => markReadMutation.mutate(notif.id)} className="w-2.5 h-2.5 rounded-full bg-brand-500 shrink-0 self-center" title="Mark as read" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
