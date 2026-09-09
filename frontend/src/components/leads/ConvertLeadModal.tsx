import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRightLeft, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import type { Lead } from '../../types'
import { useNavigate } from 'react-router-dom'

interface Props {
  open: boolean
  onClose: () => void
  lead?: Lead | null
}

export default function ConvertLeadModal({ open, onClose, lead }: Props) {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [createDeal, setCreateDeal] = useState(true)
  const [dealName, setDealName] = useState('')
  const [dealValue, setDealValue] = useState('')

  const mutation = useMutation({
    mutationFn: () => api.post(`/leads/${lead!.id}/convert`, { 
      createDeal, 
      dealName: dealName || undefined,
      dealValue: dealValue ? Number(dealValue) : undefined 
    }),
    onSuccess: (res) => {
      toast.success('Lead converted successfully!')
      qc.invalidateQueries({ queryKey: ['leads'] })
      qc.invalidateQueries({ queryKey: ['customers'] })
      qc.invalidateQueries({ queryKey: ['deals'] })
      qc.invalidateQueries({ queryKey: ['dashboard-stats'] })
      onClose()
      navigate(`/customers/${res.data.data.customer.id}`)
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Conversion failed'),
  })

  if (!open || !lead) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-surface-800 rounded-3xl shadow-2xl w-full max-w-md p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center">
            <ArrowRightLeft size={18} className="text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 dark:text-white">Convert Lead</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Convert {lead.name} to a Customer</p>
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate() }} className="space-y-4">
          <label className="flex items-center gap-2 p-3 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
            <input type="checkbox" checked={createDeal} onChange={e => setCreateDeal(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-600" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Also create a new Deal</span>
          </label>

          {createDeal && (
            <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/50">
              <div>
                <label className="label">Deal Name</label>
                <input className="input bg-white dark:bg-surface-800" value={dealName} onChange={e => setDealName(e.target.value)} placeholder={`Deal - ${lead.name}`} />
              </div>
              <div>
                <label className="label">Estimated Value ($)</label>
                <input type="number" step="0.01" className="input bg-white dark:bg-surface-800" value={dealValue} onChange={e => setDealValue(e.target.value)} placeholder={lead.estimatedValue?.toString()} />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="btn-primary flex-1">
              {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
              {mutation.isPending ? 'Converting…' : 'Convert Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
