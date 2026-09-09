import { useState, useEffect } from 'react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { X, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import type { Contact } from '../../types'

interface Props {
  open: boolean
  onClose: () => void
  contact?: Contact | null
}

const EMPTY = {
  firstName: '', lastName: '', jobTitle: '', email: '', phone: '', notes: '', customerId: ''
}

export default function ContactModal({ open, onClose, contact }: Props) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ ...EMPTY })

  const { data: customersData } = useQuery({
    queryKey: ['customers-list'],
    queryFn: () => api.get('/customers?limit=500').then(r => r.data.data),
    enabled: open,
  })

  useEffect(() => {
    if (contact) {
      setForm({
        firstName: contact.firstName, lastName: contact.lastName, jobTitle: contact.jobTitle || '',
        email: contact.email || '', phone: contact.phone || '', notes: contact.notes || '',
        customerId: contact.customerId
      })
    } else {
      setForm({ ...EMPTY })
    }
  }, [contact, open])

  const mutation = useMutation({
    mutationFn: () => contact ? api.put(`/contacts/${contact.id}`, form) : api.post('/contacts', form),
    onSuccess: () => {
      toast.success(contact ? 'Contact updated' : 'Contact created')
      qc.invalidateQueries({ queryKey: ['contacts'] })
      qc.invalidateQueries({ queryKey: ['customer'] })
      onClose()
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Failed to save'),
  })

  if (!open) return null

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-surface-800 rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{contact ? 'Edit Contact' : 'Add Contact'}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-xl"><X size={18} /></button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate() }} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">First Name *</label>
              <input className="input" value={form.firstName} onChange={e => set('firstName', e.target.value)} required />
            </div>
            <div>
              <label className="label">Last Name *</label>
              <input className="input" value={form.lastName} onChange={e => set('lastName', e.target.value)} required />
            </div>
            <div className="col-span-2">
              <label className="label">Customer Account *</label>
              <select className="select" value={form.customerId} onChange={e => set('customerId', e.target.value)} required>
                <option value="">Select Customer</option>
                {(customersData ?? []).map((c: {id:string;name:string}) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Job Title</label>
              <input className="input" value={form.jobTitle} onChange={e => set('jobTitle', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} />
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
              {mutation.isPending ? 'Saving…' : contact ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
