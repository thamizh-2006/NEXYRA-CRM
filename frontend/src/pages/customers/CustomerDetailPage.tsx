import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Edit2, Trash2, Plus, Mail, Phone, MapPin, Building2, User, Calendar, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import CustomerModal from '../../components/customers/CustomerModal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import NoteSection from '../../components/shared/NoteSection'
import type { Customer } from '../../types'

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'badge-green', INACTIVE: 'badge-gray', PROSPECT: 'badge-yellow', CHURNED: 'badge-red',
}
const DEAL_STAGE_BADGE: Record<string, string> = {
  WON: 'badge-green', LOST: 'badge-red', NEGOTIATION: 'badge-blue', PROPOSAL: 'badge-yellow', QUALIFIED: 'badge-purple', NEW: 'badge-indigo',
}

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => api.get(`/customers/${id}`).then(r => r.data.data as Customer),
  })

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/customers/${id}`),
    onSuccess: () => { toast.success('Customer deleted'); navigate('/customers') },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Delete failed'),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={32} className="animate-spin text-brand-500" />
    </div>
  )

  if (!data) return <div className="text-center text-slate-400 py-20">Customer not found.</div>

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/customers" className="btn-ghost p-2 rounded-xl"><ArrowLeft size={18} /></Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{data.name}</h1>
          {data.company && <p className="text-slate-400 text-sm">{data.company}</p>}
        </div>
        <span className={STATUS_BADGE[data.status] || 'badge-gray'}>{data.status}</span>
        <button onClick={() => setEditOpen(true)} className="btn-secondary"><Edit2 size={14} /> Edit</button>
        <button onClick={() => setDeleteOpen(true)} className="btn-danger"><Trash2 size={14} /> Delete</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Info */}
        <div className="space-y-4">
          <div className="card p-5 space-y-3">
            <h3 className="font-semibold text-slate-800 dark:text-white">Customer Info</h3>
            {data.email && <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Mail size={14} className="text-slate-400 shrink-0" />{data.email}</div>}
            {data.phone && <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Phone size={14} className="text-slate-400 shrink-0" />{data.phone}</div>}
            {data.industry && <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Building2 size={14} className="text-slate-400 shrink-0" />{data.industry}</div>}
            {(data.city || data.country) && <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><MapPin size={14} className="text-slate-400 shrink-0" />{[data.city, data.state, data.country].filter(Boolean).join(', ')}</div>}
            {data.assignedUser && <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><User size={14} className="text-slate-400 shrink-0" />{data.assignedUser.name}</div>}
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><Calendar size={14} className="text-slate-400 shrink-0" />Created {format(new Date(data.createdAt), 'MMM d, yyyy')}</div>
          </div>

          {/* Contacts */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-800 dark:text-white">Contacts ({data.contacts?.length ?? 0})</h3>
              <Link to="/contacts" state={{ customerId: id }} className="btn-ghost p-1"><Plus size={14} /></Link>
            </div>
            <div className="space-y-2">
              {data.contacts?.length === 0 && <p className="text-xs text-slate-400">No contacts yet</p>}
              {data.contacts?.map(c => (
                <div key={c.id} className="text-sm">
                  <p className="font-medium text-slate-700 dark:text-slate-200">{c.firstName} {c.lastName}</p>
                  <p className="text-xs text-slate-400">{c.jobTitle} {c.email ? `· ${c.email}` : ''}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Deals + Notes + Activity */}
        <div className="lg:col-span-2 space-y-4">
          {/* Deals */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800 dark:text-white">Deals ({data.deals?.length ?? 0})</h3>
              <Link to="/deals" className="btn-ghost text-xs"><Plus size={12} /> New Deal</Link>
            </div>
            {data.deals?.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">No deals yet</p>
            ) : (
              <div className="space-y-2">
                {data.deals?.map(d => (
                  <Link key={d.id} to={`/deals/${d.id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <div>
                      <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">{d.name}</p>
                      <p className="text-xs text-slate-400">{d.assignedUser?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-800 dark:text-white text-sm">${Number(d.value).toLocaleString()}</p>
                      <span className={`badge ${DEAL_STAGE_BADGE[d.stage] || 'badge-gray'}`}>{d.stage}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <NoteSection entityType="customer" entityId={id!} notes={data.notes ?? []} />

          {/* Recent Activity */}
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

      <CustomerModal open={editOpen} onClose={() => { setEditOpen(false); qc.invalidateQueries({ queryKey: ['customer', id] }) }} customer={data} />
      <ConfirmDialog open={deleteOpen} title="Delete Customer" message="This will permanently delete the customer and all associated data." onConfirm={() => deleteMutation.mutate()} onCancel={() => setDeleteOpen(false)} loading={deleteMutation.isPending} />
    </div>
  )
}
