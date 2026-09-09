import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Edit2, Trash2, Mail, Phone, Building2, User, Calendar, Loader2, ArrowRightLeft } from 'lucide-react'
import { useState } from 'react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import LeadModal from '../../components/leads/LeadModal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import ConvertLeadModal from '../../components/leads/ConvertLeadModal'
import NoteSection from '../../components/shared/NoteSection'
import type { Lead } from '../../types'

const STATUS_BADGE: Record<string, string> = {
  NEW: 'badge-indigo', CONTACTED: 'badge-blue', QUALIFIED: 'badge-purple',
  PROPOSAL: 'badge-yellow', CONVERTED: 'badge-green', LOST: 'badge-red',
}

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [convertOpen, setConvertOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => api.get(`/leads/${id}`).then(r => r.data.data as Lead),
  })

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/leads/${id}`),
    onSuccess: () => { toast.success('Lead deleted'); navigate('/leads') },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Delete failed'),
  })

  if (isLoading) return <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-brand-500" /></div>
  if (!data) return <div className="text-center text-slate-400 py-20">Lead not found.</div>

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center gap-4">
        <Link to="/leads" className="btn-ghost p-2 rounded-xl"><ArrowLeft size={18} /></Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{data.name}</h1>
          {data.company && <p className="text-slate-400 text-sm">{data.company}</p>}
        </div>
        <span className={STATUS_BADGE[data.status] || 'badge-gray'}>{data.status}</span>
        {data.status !== 'CONVERTED' && data.status !== 'LOST' && (
          <button onClick={() => setConvertOpen(true)} className="btn-primary"><ArrowRightLeft size={14} /> Convert</button>
        )}
        <button onClick={() => setEditOpen(true)} className="btn-secondary"><Edit2 size={14} /> Edit</button>
        <button onClick={() => setDeleteOpen(true)} className="btn-danger"><Trash2 size={14} /> Delete</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-4">
          <div className="card p-5 space-y-3">
            <h3 className="font-semibold text-slate-800 dark:text-white">Lead Info</h3>
            {data.email && <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Mail size={14} className="text-slate-400 shrink-0" />{data.email}</div>}
            {data.phone && <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Phone size={14} className="text-slate-400 shrink-0" />{data.phone}</div>}
            {data.estimatedValue && <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Building2 size={14} className="text-slate-400 shrink-0" />${Number(data.estimatedValue).toLocaleString()}</div>}
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><User size={14} className="text-slate-400 shrink-0" />{data.assignedUser?.name || 'Unassigned'}</div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Calendar size={14} className="text-slate-400 shrink-0" />Created {format(new Date(data.createdAt), 'MMM d, yyyy')}</div>
          </div>

          {data.notes && (
            <div className="card p-5">
              <h3 className="font-semibold text-slate-800 dark:text-white mb-2">Initial Notes</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{data.notes}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <NoteSection entityType="lead" entityId={id!} notes={data.notes_rel ?? []} />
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

      <LeadModal open={editOpen} onClose={() => { setEditOpen(false); qc.invalidateQueries({ queryKey: ['lead', id] }) }} lead={data} />
      <ConfirmDialog open={deleteOpen} title="Delete Lead" message="Are you sure?" onConfirm={() => deleteMutation.mutate()} onCancel={() => setDeleteOpen(false)} loading={deleteMutation.isPending} />
      <ConvertLeadModal open={convertOpen} onClose={() => setConvertOpen(false)} lead={data} />
    </div>
  )
}
