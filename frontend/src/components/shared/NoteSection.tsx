import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Send, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../lib/api'
import type { Note } from '../../types'
import { useAuthStore } from '../../store/authStore'

interface Props {
  entityType: 'customer' | 'lead' | 'deal'
  entityId: string
  notes: Note[]
}

export default function NoteSection({ entityType, entityId, notes: initialNotes }: Props) {
  const qc = useQueryClient()
  const user = useAuthStore(s => s.user)
  const [content, setContent] = useState('')

  const queryKey = [entityType, entityId]
  const notes: Note[] = initialNotes

  const createMutation = useMutation({
    mutationFn: () => api.post('/notes', { content, [`${entityType}Id`]: entityId }),
    onSuccess: () => {
      toast.success('Note added')
      setContent('')
      qc.invalidateQueries({ queryKey })
    },
    onError: () => toast.error('Failed to add note'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/notes/${id}`),
    onSuccess: () => { toast.success('Note deleted'); qc.invalidateQueries({ queryKey }) },
    onError: () => toast.error('Failed to delete note'),
  })

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Notes ({notes.length})</h3>

      {/* Add note */}
      <div className="flex gap-2 mb-5">
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Add a note…"
          rows={2}
          className="input resize-none flex-1"
          onKeyDown={e => { if (e.key === 'Enter' && e.metaKey && content.trim()) createMutation.mutate() }}
        />
        <button
          onClick={() => content.trim() && createMutation.mutate()}
          disabled={!content.trim() || createMutation.isPending}
          className="btn-primary px-3 self-end"
        >
          <Send size={14} />
        </button>
      </div>

      {/* Notes list */}
      <div className="space-y-3">
        {notes.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No notes yet</p>}
        {notes.map(note => (
          <div key={note.id} className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-700 dark:text-brand-400 text-[10px] font-bold">
                  {note.author?.name?.charAt(0)}
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{note.author?.name}</span>
                <span className="text-xs text-slate-400">{format(new Date(note.createdAt), 'MMM d, h:mm a')}</span>
              </div>
              {note.authorId === user?.id && (
                <button onClick={() => deleteMutation.mutate(note.id)} className="text-slate-300 hover:text-red-400 transition-colors">
                  <Trash2 size={12} />
                </button>
              )}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{note.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
