import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Edit2, Trash2, Loader2, UserRound, Phone, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../lib/api'
import type { Contact } from '../types'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import ContactModal from '../components/contacts/ContactModal'

export default function ContactsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editContact, setEditContact] = useState<Contact | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['contacts', search],
    queryFn: () => api.get('/contacts', { params: { limit: 100, search: search || undefined } }).then(r => r.data.data as Contact[]),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/contacts/${id}`),
    onSuccess: () => { toast.success('Contact deleted'); qc.invalidateQueries({ queryKey: ['contacts'] }); setDeleteId(null) },
    onError: () => toast.error('Delete failed'),
  })

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Contacts</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage people at customer accounts</p>
        </div>
        <button onClick={() => { setEditContact(null); setModalOpen(true) }} className="btn-primary">
          <Plus size={16} /> Add Contact
        </button>
      </div>

      <div className="card p-3 flex items-center justify-between gap-3">
        <div className="flex-1 max-w-sm flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-700">
          <Search size={16} className="text-slate-400 shrink-0" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search contacts…" className="bg-transparent text-sm outline-none flex-1 text-slate-700 dark:text-slate-200 placeholder-slate-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => <div key={i} className="skeleton h-32" />)
        ) : data?.length === 0 ? (
          <div className="col-span-full text-center py-16 text-slate-400"><p>No contacts found</p></div>
        ) : (
          data?.map(c => (
            <div key={c.id} className="card p-5 group flex flex-col">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900/40 dark:to-indigo-800/40 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold">
                    {c.firstName.charAt(0)}{c.lastName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white leading-tight">{c.firstName} {c.lastName}</h3>
                    <p className="text-xs text-slate-400">{c.jobTitle || 'No Title'}</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditContact(c); setModalOpen(true) }} className="text-slate-400 hover:text-brand-500 p-1"><Edit2 size={14} /></button>
                  <button onClick={() => setDeleteId(c.id)} className="text-slate-400 hover:text-red-500 p-1"><Trash2 size={14} /></button>
                </div>
              </div>

              <div className="mt-auto space-y-2 pt-3 border-t border-slate-100 dark:border-slate-700/50">
                {c.email && (
                  <a href={`mailto:${c.email}`} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 hover:text-brand-500 group/link">
                    <Mail size={14} className="text-slate-400 group-hover/link:text-brand-500" /> {c.email}
                  </a>
                )}
                {c.phone && (
                  <a href={`tel:${c.phone}`} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 hover:text-brand-500 group/link">
                    <Phone size={14} className="text-slate-400 group-hover/link:text-brand-500" /> {c.phone}
                  </a>
                )}
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <UserRound size={14} className="text-slate-400" />
                  <Link to={`/customers/${c.customerId}`} className="hover:text-brand-500 hover:underline truncate">
                    {c.customer?.name}
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ContactModal open={modalOpen} onClose={() => setModalOpen(false)} contact={editContact} />
      <ConfirmDialog open={!!deleteId} title="Delete Contact" message="Are you sure you want to delete this contact?" onConfirm={() => deleteId && deleteMutation.mutate(deleteId)} onCancel={() => setDeleteId(null)} loading={deleteMutation.isPending} />
    </div>
  )
}
