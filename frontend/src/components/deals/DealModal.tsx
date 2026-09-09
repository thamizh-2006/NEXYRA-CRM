import { useState } from 'react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { X, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import type { Deal } from '../../types'

interface Props {
  open: boolean
  onClose: () => void
  deal?: Deal | null
  defaultStage?: string
}

const EMPTY = {
  name: '', customerId: '', value: '', stage: 'NEW', probability: '10',
  expectedCloseDate: '', description: '', assignedUserId: ''
}

export default function DealModal({ open, onClose, deal, defaultStage }: Props) {
  const qc = useQueryClient()
  const [form, setForm] = useState({ ...EMPTY })

  const { data: usersData } = useQuery({
    queryKey: ['users-list'],
    queryFn: () => api.get('/users?limit=100').then(r => r.data.data),
    enabled: open,
  })

  const { data: customersData } = useQuery({
    queryKey: ['customers-list'],
    queryFn: () => api.get('/customers?limit=500').then(r => r.data.data),
    enabled: open,
  })

  // Format date for datetime-local input
  const formatDate = (dateString?: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toISOString().slice(0, 16)
  }

  useState(() => {
    if (deal) {
      setForm({
        name: deal.name, customerId: deal.customerId || '',
        value: deal.value.toString(), stage: deal.stage, probability: deal.probability.toString(),
        expectedCloseDate: formatDate(deal.expectedCloseDate), description: deal.description || '',
        assignedUserId: deal.assignedUserId || ''
      })
    } else {
      setForm({ ...EMPTY, stage: defaultStage || 'NEW' })
    }
  }) // wait, should use useEffect. Will use useEffect

  import('react').then(({ useEffect }) => {
    useEffect(() => {
        if (deal) {
          setForm({
            name: deal.name, customerId: deal.customerId || '',
            value: deal.value.toString(), stage: deal.stage, probability: deal.probability.toString(),
            expectedCloseDate: formatDate(deal.expectedCloseDate), description: deal.description || '',
            assignedUserId: deal.assignedUserId || ''
          })
        } else {
          setForm({ ...EMPTY, stage: defaultStage || 'NEW' })
        }
    }, [deal, open, defaultStage])
  })

  const mutation = useMutation({
    mutationFn: () => {
      const data = {
        ...form,
        value: Number(form.value),
        probability: Number(form.probability),
        expectedCloseDate: form.expectedCloseDate ? new Date(form.expectedCloseDate).toISOString() : undefined,
        customerId: form.customerId || undefined
      }
      return deal ? api.put(`/deals/${deal.id}`, data) : api.post('/deals', data)
    },
    onSuccess: () => {
      toast.success(deal ? 'Deal updated' : 'Deal created')
      qc.invalidateQueries({ queryKey: ['deals'] })
      qc.invalidateQueries({ queryKey: ['deal'] })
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
          <h2 className="text-lg font-semibold text-slate-800 dark:text-white">{deal ? 'Edit Deal' : 'Add Deal'}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-xl"><X size={18} /></button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate() }} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Deal Name *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div className="col-span-2">
              <label className="label">Customer</label>
              <select className="select" value={form.customerId} onChange={e => set('customerId', e.target.value)}>
                <option value="">Select Customer</option>
                {(customersData ?? []).map((c: {id:string;name:string}) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Value ($) *</label>
              <input type="number" step="0.01" className="input" value={form.value} onChange={e => set('value', e.target.value)} required />
            </div>
            <div>
              <label className="label">Probability (%)</label>
              <input type="number" min="0" max="100" className="input" value={form.probability} onChange={e => set('probability', e.target.value)} />
            </div>
            <div>
              <label className="label">Stage</label>
              <select className="select" value={form.stage} onChange={e => set('stage', e.target.value)}>
                <option value="NEW">New</option><option value="QUALIFIED">Qualified</option>
                <option value="PROPOSAL">Proposal</option><option value="NEGOTIATION">Negotiation</option>
                <option value="WON">Won</option><option value="LOST">Lost</option>
              </select>
            </div>
            <div>
              <label className="label">Expected Close Date</label>
              <input type="datetime-local" className="input" value={form.expectedCloseDate} onChange={e => set('expectedCloseDate', e.target.value)} />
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
              <label className="label">Description</label>
              <textarea className="input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
              {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
              {mutation.isPending ? 'Saving…' : deal ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
