import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Check, Clock, AlertCircle, PhoneCall, Mail, Calendar, Trash2, Loader2, Play, Edit2 } from 'lucide-react'
import { format, isPast } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../lib/api'
import type { Task } from '../types'
import TaskModal from '../components/tasks/TaskModal'
import ConfirmDialog from '../components/ui/ConfirmDialog'

const PRIORITY_COLORS: Record<string, string> = { LOW: 'text-slate-400 bg-slate-100 dark:bg-slate-800', MEDIUM: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20', HIGH: 'text-red-500 bg-red-50 dark:bg-red-900/20' }
const TYPE_ICONS: Record<string, React.ReactNode> = { TASK: <Check size={14} />, CALL: <PhoneCall size={14} />, MEETING: <Calendar size={14} />, EMAIL: <Mail size={14} />, FOLLOW_UP: <Clock size={14} /> }

export default function TasksPage() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState('ALL')
  const [modalOpen, setModalOpen] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data: tasksData, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: () => api.get('/tasks', { params: { limit: 100 } }).then(r => r.data.data as Task[]),
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: string }) => api.put(`/tasks/${id}`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/tasks/${id}`),
    onSuccess: () => { toast.success('Task deleted'); qc.invalidateQueries({ queryKey: ['tasks'] }); setDeleteId(null) },
  })

  const filteredTasks = (tasksData || []).filter(t => {
    if (filter === 'PENDING') return t.status !== 'COMPLETED'
    if (filter === 'COMPLETED') return t.status === 'COMPLETED'
    return true
  }).sort((a, b) => {
    if (a.status === 'COMPLETED' && b.status !== 'COMPLETED') return 1
    if (a.status !== 'COMPLETED' && b.status === 'COMPLETED') return -1
    if (!a.dueDate) return 1
    if (!b.dueDate) return -1
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  })

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tasks</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your to-dos and follow-ups</p>
        </div>
        <button onClick={() => { setEditTask(null); setModalOpen(true) }} className="btn-primary">
          <Plus size={16} /> New Task
        </button>
      </div>

      <div className="card p-2 flex gap-1 bg-white dark:bg-surface-800 w-fit">
        {['ALL', 'PENDING', 'COMPLETED'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
          >
            {f === 'ALL' ? 'All Tasks' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {isLoading ? (
          Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-20" />)
        ) : filteredTasks.length === 0 ? (
          <div className="card py-16 text-center text-slate-400">No tasks found</div>
        ) : (
          filteredTasks.map(t => {
            const isCompleted = t.status === 'COMPLETED'
            const isOverdue = !isCompleted && t.dueDate && isPast(new Date(t.dueDate))

            return (
              <div key={t.id} className={`card p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition-all hover:shadow-md ${isCompleted ? 'opacity-60 bg-slate-50 dark:bg-slate-800/50' : ''}`}>
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <button
                    onClick={() => updateStatusMutation.mutate({ id: t.id, status: isCompleted ? 'PENDING' : 'COMPLETED' })}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${isCompleted ? 'bg-emerald-500 border-emerald-500 text-white' : isOverdue ? 'border-red-400 text-transparent hover:border-red-500' : 'border-slate-300 dark:border-slate-600 text-transparent hover:border-brand-500'}`}
                  >
                    <Check size={14} />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${PRIORITY_COLORS[t.priority]}`}>
                        {TYPE_ICONS[t.type]} {t.type}
                      </span>
                      {isOverdue && <span className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400"><AlertCircle size={10} /> Overdue</span>}
                    </div>
                    <p className={`font-semibold text-sm sm:text-base truncate ${isCompleted ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                      {t.title}
                    </p>
                    <div className="flex items-center gap-3 text-xs mt-1 text-slate-500 dark:text-slate-400">
                      {t.dueDate && <span>{format(new Date(t.dueDate), 'MMM d, h:mm a')}</span>}
                      {t.relatedCustomer && <span>· Customer: {t.relatedCustomer.name}</span>}
                      {t.relatedLead && <span>· Lead: {t.relatedLead.name}</span>}
                      {t.relatedDeal && <span>· Deal: {t.relatedDeal.name}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:ml-auto pl-10 sm:pl-0">
                  {!isCompleted && t.status !== 'IN_PROGRESS' && (
                    <button onClick={() => updateStatusMutation.mutate({ id: t.id, status: 'IN_PROGRESS' })} className="btn-secondary py-1 px-2 text-xs" title="Start Task"><Play size={12} /> Start</button>
                  )}
                  {t.status === 'IN_PROGRESS' && (
                    <span className="badge badge-blue text-[10px]">In Progress</span>
                  )}
                  <button onClick={() => { setEditTask(t); setModalOpen(true) }} className="btn-ghost p-2 text-slate-400 hover:text-brand-500"><Plus size={14} className="rotate-45" style={{ display: 'none' }}/><Edit2 size={16} /></button>
                  <button onClick={() => setDeleteId(t.id)} className="btn-ghost p-2 text-slate-400 hover:text-red-500"><Trash2 size={16} /></button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} task={editTask} />
      <ConfirmDialog open={!!deleteId} title="Delete Task" message="Are you sure?" onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} onCancel={() => setDeleteId(null)} loading={deleteMutation.isPending} />
    </div>
  )
}
