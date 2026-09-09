import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Filter, Edit2, Trash2, Eye, ChevronLeft, ChevronRight, Loader2, Building2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import type { Customer } from '../../types'
import CustomerModal from '../../components/customers/CustomerModal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: 'badge-green', INACTIVE: 'badge-gray', PROSPECT: 'badge-yellow', CHURNED: 'badge-red',
}

export default function CustomersPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['customers', page, search, status],
    queryFn: () =>
      api.get('/customers', { params: { page, limit: 15, search: search || undefined, status: status || undefined } })
        .then(r => r.data),
    placeholderData: prev => prev,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/customers/${id}`),
    onSuccess: () => { toast.success('Customer deleted'); qc.invalidateQueries({ queryKey: ['customers'] }); setDeleteId(null) },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Delete failed'),
  })

  const customers: Customer[] = data?.data ?? []
  const pagination = data?.pagination

  const openCreate = () => { setEditCustomer(null); setModalOpen(true) }
  const openEdit = (c: Customer) => { setEditCustomer(c); setModalOpen(true) }

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Customers</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{pagination?.total ?? 0} total customers</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Customer
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-52 flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-700">
          <Search size={16} className="text-slate-400 shrink-0" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search customers…"
            className="bg-transparent text-sm outline-none flex-1 text-slate-700 dark:text-slate-200 placeholder-slate-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-slate-400" />
          <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }} className="select text-sm py-2 w-36">
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PROSPECT">Prospect</option>
            <option value="INACTIVE">Inactive</option>
            <option value="CHURNED">Churned</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Industry</th>
              <th>Location</th>
              <th>Status</th>
              <th>Contacts</th>
              <th>Deals</th>
              <th>Assigned To</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array(8).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={8}><div className="skeleton h-8 my-1" /></td></tr>
              ))
            ) : customers.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-16 text-slate-400">
                <Building2 size={32} className="mx-auto mb-2 opacity-30" />
                <p>No customers found</p>
              </td></tr>
            ) : customers.map(c => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-700 dark:text-brand-400 font-bold text-sm shrink-0">
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <Link to={`/customers/${c.id}`} className="font-semibold text-slate-800 dark:text-slate-100 hover:text-brand-600 dark:hover:text-brand-400">
                        {c.name}
                      </Link>
                      {c.company && <p className="text-xs text-slate-400">{c.company}</p>}
                    </div>
                  </div>
                </td>
                <td>{c.industry || '—'}</td>
                <td>{[c.city, c.country].filter(Boolean).join(', ') || '—'}</td>
                <td><span className={STATUS_BADGE[c.status] || 'badge-gray'}>{c.status}</span></td>
                <td>{c._count?.contacts ?? 0}</td>
                <td>{c._count?.deals ?? 0}</td>
                <td>{c.assignedUser?.name || '—'}</td>
                <td>
                  <div className="flex items-center gap-1">
                    <Link to={`/customers/${c.id}`} className="btn-ghost p-1.5 rounded-lg text-slate-400 hover:text-brand-600">
                      <Eye size={14} />
                    </Link>
                    <button onClick={() => openEdit(c)} className="btn-ghost p-1.5 rounded-lg text-slate-400 hover:text-brand-600">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => setDeleteId(c.id)} className="btn-ghost p-1.5 rounded-lg text-slate-400 hover:text-red-500">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(page - 1) * 15 + 1}–{Math.min(page * 15, pagination.total)} of {pagination.total}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary py-1.5 px-3">
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => setPage(p => p + 1)} disabled={page >= pagination.pages} className="btn-secondary py-1.5 px-3">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      <CustomerModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        customer={editCustomer}
      />

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Customer"
        message="Are you sure you want to delete this customer? All contacts, deals, and notes will be affected."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  )
}
