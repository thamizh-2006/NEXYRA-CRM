import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Edit2, Trash2, DollarSign, Calendar, User, Loader2, Building2, TrendingUp, Percent } from 'lucide-react'
import { useState } from 'react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import DealModal from '../../components/deals/DealModal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import NoteSection from '../../components/shared/NoteSection'
import type { Deal } from '../../types'

const STAGE_COLORS: Record<string, string> = {
  NEW: 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400',
  QUALIFIED: 'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  PROPOSAL: 'border-yellow-500 bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400',
  NEGOTIATION: 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
  WON: 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400',
  LOST: 'border-red-500 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400',
}
const STAGES = ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']

export default function DealDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['deal', id],
    queryFn: () => api.get(`/deals/${id}`).then(r => r.data.data as Deal),
  })

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/deals/${id}`),
    onSuccess: () => { toast.success('Deal deleted'); navigate('/deals') },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Delete failed'),
  })

  const updateStageMutation = useMutation({
    mutationFn: (stage: string) => api.put(`/deals/${id}`, { stage }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deal', id] }),
  })

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-brand-500" /></div>
  if (!data) return <div className="text-center text-slate-400 py-20">Deal not found.</div>

  const currentStageIndex = STAGES.indexOf(data.stage)

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/deals" className="btn-ghost p-2 rounded-xl"><ArrowLeft size={18} /></Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{data.name}</h1>
          <p className="text-slate-400 text-sm">Deal</p>
        </div>
        <button onClick={() => setEditOpen(true)} className="btn-secondary"><Edit2 size={14} /> Edit</button>
        <button onClick={() => setDeleteOpen(true)} className="btn-danger"><Trash2 size={14} /> Delete</button>
      </div>

      {/* Progress Bar Pipeline */}
      <div className="card p-5">
        <div className="flex justify-between items-center relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 dark:bg-slate-700 -z-10 -translate-y-1/2" />
          {STAGES.map((s, i) => {
            const isCompleted = i <= currentStageIndex
            const isCurrent = i === currentStageIndex
            const isLossOrWon = (s === 'WON' || s === 'LOST')
            
            // If lost, only color up to the loss. If won, color all green
            let bgColor = 'bg-slate-200 dark:bg-slate-700 text-slate-400'
            let ring = ''
            
            if (data.stage === 'LOST') {
              if (s === 'LOST') bgColor = 'bg-red-500 text-white'
              else if (i < currentStageIndex) bgColor = 'bg-red-200 dark:bg-red-900 text-red-700 dark:text-red-400'
            } else {
              if (isCurrent && !isLossOrWon) {
                bgColor = 'bg-brand-500 text-white'
                ring = 'ring-4 ring-brand-100 dark:ring-brand-900/30'
              }
              else if (isCompleted) bgColor = 'bg-brand-500 text-white'
            }

            return (
              <button
                key={s}
                disabled={s === 'WON' || s === 'LOST' ? false : false} // Allow clicking any to change stage
                onClick={() => updateStageMutation.mutate(s)}
                className={`relative flex flex-col items-center group`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${bgColor} ${ring} group-hover:scale-110`}>
                  {i + 1}
                </div>
                <span className={`mt-2 text-xs font-medium ${isCurrent ? 'text-slate-900 dark:text-white' : 'text-slate-500'}`}>
                  {s}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Info */}
        <div className="space-y-4">
          <div className="card p-5 space-y-4">
            <div className={`p-4 rounded-xl border flex items-center justify-between ${STAGE_COLORS[data.stage] || STAGE_COLORS.NEW}`}>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider opacity-70">Current Stage</p>
                <p className="font-bold text-lg">{data.stage}</p>
              </div>
              <TrendingUp size={24} className="opacity-50" />
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <DollarSign size={16} className="text-emerald-500 shrink-0" />
                <span className="font-medium text-slate-800 dark:text-white text-base">${Number(data.value).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <Percent size={14} className="text-slate-400 shrink-0" />
                {data.probability}% Probability
              </div>
              {data.customer && (
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <Building2 size={14} className="text-slate-400 shrink-0" />
                  <Link to={`/customers/${data.customer.id}`} className="hover:text-brand-500 hover:underline">{data.customer.name}</Link>
                </div>
              )}
              {data.expectedCloseDate && (
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <Calendar size={14} className="text-slate-400 shrink-0" />
                  Expected: {format(new Date(data.expectedCloseDate), 'MMM d, yyyy')}
                </div>
              )}
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <User size={14} className="text-slate-400 shrink-0" />
                {data.assignedUser?.name || 'Unassigned'}
              </div>
            </div>

            {data.description && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-700/50">
                <p className="text-xs font-semibold text-slate-400 mb-1">Description</p>
                <p className="text-sm text-slate-700 dark:text-slate-300">{data.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Notes + Activity */}
        <div className="lg:col-span-2 space-y-4">
          <NoteSection entityType="deal" entityId={id!} notes={data.notes ?? []} />

          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Activity History</h3>
            <div className="space-y-3">
              {data.activities?.length === 0 && <p className="text-sm text-slate-400">No activity yet</p>}
              {data.activities?.map(a => (
                <div key={a.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-brand-400 mt-1.5 shrink-0" />
                  <div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{a.title}</p>
                    <p className="text-xs text-slate-400">{a.user?.name} · {format(new Date(a.createdAt), 'MMM d, h:mm a')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <DealModal open={editOpen} onClose={() => { setEditOpen(false); qc.invalidateQueries({ queryKey: ['deal', id] }) }} deal={data} />
      <ConfirmDialog open={deleteOpen} title="Delete Deal" message="Are you sure you want to delete this deal?" onConfirm={() => deleteMutation.mutate()} onCancel={() => setDeleteOpen(false)} loading={deleteMutation.isPending} />
    </div>
  )
}
