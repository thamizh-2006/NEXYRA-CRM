import { useState, useEffect } from 'react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { X, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import type { Lead } from '../../types'

interface Props {
  open: boolean
  onClose: () => void
  lead?: Lead | null
}

const EMPTY = {
  name: '', company: '', email: '', phone: '', source: 'OTHER', status: 'NEW',
  priority: 'MEDIUM', estimatedValue: '', notes: '', assignedUserId: ''
}

export default function LeadModal({ open, onClose, lead }: Props) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ ...EMPTY })

  const { data: usersData } = useQuery({
    queryKey: ['users-list'],
    queryFn: () => api.get('/users?limit=100').then(r => r.data.data),
    enabled: open,
  })

  useEffect(() => {
    if (lead) {
      setForm({
        name: lead.name, company: lead.company || '', email: lead.email || '', phone: lead.phone || '',
        source: lead.source, status: lead.status, priority: lead.priority,
        estimatedValue: lead.estimatedValue?.toString() || '', notes: lead.notes || '',
        assignedUserId: lead.assignedUserId || ''
      })
    } else {
      setForm({ ...EMPTY })
    }
  }, [lead, open])

  const mutation = useMutation({
    mutationFn: () => {
      const data = { ...form, estimatedValue: form.estimatedValue ? Number(form.estimatedValue) : undefined }
      return lead ? api.put(`/leads/${lead.id}`, data) : api.post('/leads', data)
    },
    onSuccess: () => {
      toast.success(lead ? 'Lead updated' : 'Lead created')
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['lead'] })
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
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{lead ? 'Edit Lead' : 'Add Lead'}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-xl"><X size={18} /></button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate() }} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Full Name *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div>
              <label className="label">Company</label>
              <input className="input" value={form.company} onChange={e => set('company', e.target.value)} />
            </div>
            <div>
              <label className="label">Estimated Value ($)</label>
              <input type="number" step="0.01" className="input" value={form.estimatedValue} onChange={e => set('estimatedValue', e.target.value)} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="select" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="NEW">New</option><option value="CONTACTED">Contacted</option>
                <option value="QUALIFIED">Qualified</option><option value="PROPOSAL">Proposal</option>
                <option value="CONVERTED">Converted</option><option value="LOST">Lost</option>
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="select" value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
              </select>
            </div>
            <div>
              <label className="label">Source</label>
              <select className="select" value={form.source} onChange={e => set('source', e.target.value)}>
                <option value="WEBSITE">Website</option><option value="REFERRAL">Referral</option>
                <option value="SOCIAL_MEDIA">Social Media</option><option value="EMAIL_CAMPAIGN">Email</option>
                <option value="COLD_CALL">Cold Call</option><option value="TRADE_SHOW">Trade Show</option>
                <option value="PARTNER">Partner</option><option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Assign To</label>
              <select className="select" value={form.assignedUserId} onChange={e => set('assignedUserId', e.target.value)}>
                <option value="">Unassigned</option>
                {(usersData ?? []).map((u: {id:string;name:string}) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Notes</label>
              <textarea className="input" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
              {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
              {mutation.isPending ? 'Saving…' : lead ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
