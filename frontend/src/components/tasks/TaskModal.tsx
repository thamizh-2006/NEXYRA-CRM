import { useState, useEffect } from 'react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { X, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import type { Task } from '../../types'

interface Props {
  open: boolean
  onClose: () => void
  task?: Task | null
}

const EMPTY = {
  title: '', description: '', type: 'TASK', status: 'PENDING', priority: 'MEDIUM',
  dueDate: '', relatedCustomerId: '', relatedLeadId: '', relatedDealId: '', assignedUserId: ''
}

export default function TaskModal({ open, onClose, task }: Props) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ ...EMPTY })

  const { data: usersData } = useQuery({ queryKey: ['users-list'], queryFn: () => api.get('/users?limit=100').then(r => r.data.data), enabled: open })
  const { data: customersData } = useQuery({ queryKey: ['customers-list'], queryFn: () => api.get('/customers?limit=500').then(r => r.data.data), enabled: open })
  const { data: leadsData } = useQuery({ queryKey: ['leads-list'], queryFn: () => api.get('/leads?limit=500').then(r => r.data.data), enabled: open })
  const { data: dealsData } = useQuery({ queryKey: ['deals-list'], queryFn: () => api.get('/deals?limit=500').then(r => r.data.data), enabled: open })

  const formatDate = (d?: string) => d ? new Date(d).toISOString().slice(0, 16) : ''

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title, description: task.description || '', type: task.type,
        status: task.status, priority: task.priority, dueDate: formatDate(task.dueDate),
        relatedCustomerId: task.relatedCustomerId || '', relatedLeadId: task.relatedLeadId || '',
        relatedDealId: task.relatedDealId || '', assignedUserId: task.assignedUserId || ''
      })
    } else {
      setForm({ ...EMPTY })
    }
  }, [task, open])

  const mutation = useMutation({
    mutationFn: () => {
      const data = {
        ...form,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
        relatedCustomerId: form.relatedCustomerId || undefined,
        relatedLeadId: form.relatedLeadId || undefined,
        relatedDealId: form.relatedDealId || undefined,
        assignedUserId: form.assignedUserId || undefined,
      }
      return task ? api.put(`/tasks/${task.id}`, data) : api.post('/tasks', data)
    },
    onSuccess: () => {
      toast.success(task ? 'Task updated' : 'Task created')
      qc.invalidateQueries({ queryKey: ['tasks'] })
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] })
      onClose()
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Failed to save'),
  })

  if (!open) return null

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-surface-800 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{task ? 'Edit Task' : 'Add Task'}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-xl"><X size={18} /></button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate() }} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Title *</label>
              <input className="input" value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>
            <div>
              <label className="label">Type</label>
              <select className="select" value={form.type} onChange={e => set('type', e.target.value)}>
                <option value="TASK">Task</option><option value="CALL">Call</option>
                <option value="MEETING">Meeting</option><option value="EMAIL">Email</option>
                <option value="FOLLOW_UP">Follow Up</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="select" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="PENDING">Pending</option><option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="select" value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label className="label">Due Date</label>
              <input type="datetime-local" className="input" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
            </div>
            
            <div className="col-span-2 pt-2 border-t border-slate-100 dark:border-slate-700/50">
              <p className="text-xs font-semibold text-slate-500 mb-3 uppercase tracking-wider">Relations (Optional)</p>
            </div>
            
            <div className="col-span-2">
              <label className="label">Related Customer</label>
              <select className="select" value={form.relatedCustomerId} onChange={e => set('relatedCustomerId', e.target.value)}>
                <option value="">None</option>
                {(customersData ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Related Lead</label>
              <select className="select" value={form.relatedLeadId} onChange={e => set('relatedLeadId', e.target.value)}>
                <option value="">None</option>
                {(leadsData ?? []).map((l: any) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Related Deal</label>
              <select className="select" value={form.relatedDealId} onChange={e => set('relatedDealId', e.target.value)}>
                <option value="">None</option>
                {(dealsData ?? []).map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>

            <div className="col-span-2">
              <label className="label">Assign To</label>
              <select className="select" value={form.assignedUserId} onChange={e => set('assignedUserId', e.target.value)}>
                <option value="">Unassigned</option>
                {(usersData ?? []).map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Description</label>
              <textarea className="input" rows={2} value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
              {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
              {mutation.isPending ? 'Saving…' : task ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
