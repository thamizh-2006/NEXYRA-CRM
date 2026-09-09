import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Filter, Edit2, Trash2, Eye, ChevronLeft, ChevronRight, Loader2, ArrowRightLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import type { Lead } from '../../types'
import LeadModal from '../../components/leads/LeadModal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import ConvertLeadModal from '../../components/leads/ConvertLeadModal'

const STATUS_BADGE: Record<string, string> = {
  NEW: 'badge-indigo', CONTACTED: 'badge-blue', QUALIFIED: 'badge-purple',
  PROPOSAL: 'badge-yellow', CONVERTED: 'badge-green', LOST: 'badge-red',
}
const PRIORITY_BADGE: Record<string, string> = {
  LOW: 'badge-gray', MEDIUM: 'badge-blue', HIGH: 'badge-red',
}

export default function LeadsPage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editLead, setEditLead] = useState<Lead | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [convertLead, setConvertLead] = useState<Lead | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['leads', page, search, status],
    queryFn: () =>
      api.get('/leads', { params: { page, limit: 15, search: search || undefined, status: status || undefined } })
        .then(r => r.data),
    placeholderData: prev => prev,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/leads/${id}`),
    onSuccess: () => { toast.success('Lead deleted'); qc.invalidateQueries({ queryKey: ['leads'] }); setDeleteId(null) },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Delete failed'),
  })

  const leads: Lead[] = data?.data ?? []
  const pagination = data?.pagination

  const openCreate = () => { setEditLead(null); setModalOpen(true) }
  const openEdit = (l: Lead) => { setEditLead(l); setModalOpen(true) }

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Leads</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{pagination?.total ?? 0} total leads</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Lead
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-52 flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-700">
          <Search size={16} className="text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search leads…"
            className="bg-transparent text-sm outline-none flex-1 text-slate-700 dark:text-slate-200 placeholder-slate-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-400" />
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }} className="select text-sm py-2 w-36">
            <option value="">All Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="PROPOSAL">Proposal</option>
            <option value="CONVERTED">Converted</option>
            <option value="LOST">Lost</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Lead</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Value</th>
              <th>Source</th>
              <th>Assigned To</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array(8).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={7}><div className="skeleton h-8 my-1" /></td></tr>
              ))
            ) : leads.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-16 text-slate-400">
                <p>No leads found</p>
              </td></tr>
            ) : leads.map(l => (
              <tr key={l.id}>
                <td>
                  <div>
                    <Link to={`/leads/${l.id}`} className="font-semibold text-slate-800 dark:text-slate-100 hover:text-brand-600">
                      {l.name}
                    </Link>
                    {l.company && <p className="text-xs text-slate-400">{l.company}</p>}
                  </div>
                </td>
                <td><span className={STATUS_BADGE[l.status] || 'badge-gray'}>{l.status}</span></td>
                <td><span className={PRIORITY_BADGE[l.priority] || 'badge-gray'}>{l.priority}</span></td>
                <td className="font-medium">{l.estimatedValue ? `$${Number(l.estimatedValue).toLocaleString()}` : '—'}</td>
                <td className="text-xs text-slate-500">{l.source.replace('_', ' ')}</td>
                <td>{l.assignedUser?.name || '—'}</td>
                <td>
                  <div className="flex items-center gap-1 justify-end">
                    {l.status !== 'CONVERTED' && l.status !== 'LOST' && (
                      <button onClick={() => setConvertLead(l)} className="btn-ghost p-1.5 rounded-lg text-brand-600 hover:bg-brand-50" title="Convert to Customer">
                        <ArrowRightLeft size={14} />
                      </button>
                    )}
                    <button onClick={() => openEdit(l)} className="btn-ghost p-1.5 rounded-lg text-slate-400 hover:text-brand-600">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => setDeleteId(l.id)} className="btn-ghost p-1.5 rounded-lg text-slate-400 hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">Showing {(page - 1) * 15 + 1}–{Math.min(page * 15, pagination.total)} of {pagination.total}</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary py-1.5 px-3"><ChevronLeft size={16} /></button>
            <button onClick={() => setPage(p => p + 1)} disabled={page >= pagination.pages} className="btn-secondary py-1.5 px-3"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}

      <LeadModal open={modalOpen} onClose={() => setModalOpen(false)} lead={editLead} />
      <ConfirmDialog open={!!deleteId} title="Delete Lead" message="Are you sure you want to delete this lead?" onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} onCancel={() => setDeleteId(null)} loading={deleteMutation.isPending} />
      <ConvertLeadModal open={!!convertLead} onClose={() => setConvertLead(null)} lead={convertLead} />
    </div>
  )
}
