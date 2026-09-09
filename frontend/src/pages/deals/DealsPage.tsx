import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Search, Filter, Kanban, List, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  DndContext, DragOverlay, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors, DragStartEvent, DragEndEvent
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import api from '../../lib/api'
import type { Deal, DealStage } from '../../types'
import DealModal from '../../components/deals/DealModal'

const STAGES: DealStage[] = ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']
const STAGE_COLORS: Record<string, string> = {
  NEW: 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/10 text-indigo-700 dark:text-indigo-400',
  QUALIFIED: 'border-purple-500 bg-purple-50 dark:bg-purple-900/10 text-purple-700 dark:text-purple-400',
  PROPOSAL: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10 text-yellow-700 dark:text-yellow-400',
  NEGOTIATION: 'border-blue-500 bg-blue-50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-400',
  WON: 'border-green-500 bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400',
  LOST: 'border-red-500 bg-red-50 dark:bg-red-900/10 text-red-700 dark:text-red-400',
}

// Kanban Card Item
function SortableDealCard({ deal }: { deal: Deal }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: deal.id })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="pipeline-card mb-3">
      <Link to={`/deals/${deal.id}`} className="font-semibold text-slate-800 dark:text-slate-100 hover:text-brand-600 dark:hover:text-brand-400 text-sm block mb-1">
        {deal.name}
      </Link>
      <p className="text-xs text-slate-400 mb-2 truncate">{deal.customer?.name || 'No Customer'}</p>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50">
        <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">${Number(deal.value).toLocaleString()}</span>
        <span className="text-xs text-slate-400 font-medium">{deal.probability}% prob</span>
      </div>
    </div>
  )
}

function KanbanColumn({ stage, deals, onAdd }: { stage: DealStage, deals: Deal[], onAdd: () => void }) {
  return (
    <div className="flex flex-col w-80 shrink-0">
      <div className={`px-4 py-2 rounded-xl border-l-4 mb-4 flex items-center justify-between ${STAGE_COLORS[stage]}`}>
        <div>
          <h3 className="font-bold text-sm tracking-wide">{stage}</h3>
          <p className="text-xs opacity-80">{deals.length} deals · ${deals.reduce((acc, d) => acc + Number(d.value), 0).toLocaleString()}</p>
        </div>
        <button onClick={onAdd} className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded-md transition-colors">
          <Plus size={16} />
        </button>
      </div>
      <div className="flex-1 bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl p-3 border border-slate-200/50 dark:border-slate-700/30 min-h-[500px]">
        <SortableContext items={deals.map(d => d.id)} strategy={verticalListSortingStrategy}>
          {deals.map(deal => <SortableDealCard key={deal.id} deal={deal} />)}
        </SortableContext>
        {deals.length === 0 && <div className="h-24 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center text-slate-400 text-xs font-medium">Drop here</div>}
      </div>
    </div>
  )
}

export default function DealsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'kanban' | 'list'>('kanban')
  const [modalOpen, setModalOpen] = useState(false)
  const [defaultStage, setDefaultStage] = useState<string>('NEW')
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['deals', search],
    queryFn: () => api.get('/deals', { params: { limit: 100, search: search || undefined } }).then(r => r.data.data as Deal[]),
  })

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string, stage: DealStage }) => api.put(`/deals/${id}`, { stage }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deals'] }),
  })

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor))

  const handleDragStart = (e: DragStartEvent) => {
    const deal = data?.find(d => d.id === e.active.id)
    if (deal) setActiveDeal(deal)
  }

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveDeal(null)
    const { active, over } = e
    if (!over) return

    const dealId = active.id as string
    const targetId = over.id as string

    // Find target stage
    let newStage: DealStage | null = null
    if (STAGES.includes(targetId as DealStage)) {
      newStage = targetId as DealStage
    } else {
      const overDeal = data?.find(d => d.id === targetId)
      if (overDeal) newStage = overDeal.stage
    }

    const currentDeal = data?.find(d => d.id === dealId)
    if (newStage && currentDeal && currentDeal.stage !== newStage) {
      // Optimistic update
      qc.setQueryData(['deals', search], (old: Deal[] | undefined) => {
        if (!old) return old
        return old.map(d => d.id === dealId ? { ...d, stage: newStage! } : d)
      })
      updateStageMutation.mutate({ id: dealId, stage: newStage })
    }
  }

  const deals = data || []
  const dealsByStage = STAGES.reduce((acc, stage) => {
    acc[stage] = deals.filter(d => d.stage === stage)
    return acc
  }, {} as Record<DealStage, Deal[]>)

  return (
    <div className="space-y-5 animate-slide-up flex flex-col h-[calc(100vh-6rem)]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pipeline</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{deals.length} active deals</p>
        </div>
        <button onClick={() => { setDefaultStage('NEW'); setModalOpen(true) }} className="btn-primary">
          <Plus size={16} /> Add Deal
        </button>
      </div>

      <div className="card p-3 flex items-center justify-between gap-3 shrink-0">
        <div className="flex-1 max-w-sm flex items-center gap-2 bg-slate-50 dark:bg-slate-800 rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-700">
          <Search size={16} className="text-slate-400 shrink-0" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search deals…" className="bg-transparent text-sm outline-none flex-1 text-slate-700 dark:text-slate-200 placeholder-slate-400" />
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center"><Loader2 size={32} className="animate-spin text-brand-500" /></div>
      ) : (
        <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
          <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="flex gap-4 h-full">
              {STAGES.map(stage => (
                <KanbanColumn
                  key={stage}
                  stage={stage}
                  deals={dealsByStage[stage]}
                  onAdd={() => { setDefaultStage(stage); setModalOpen(true) }}
                />
              ))}
            </div>
            <DragOverlay>
              {activeDeal ? (
                <div className="pipeline-card opacity-90 shadow-xl scale-105 rotate-2 w-80">
                  <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-1">{activeDeal.name}</div>
                  <div className="flex justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/50">
                    <span className="font-bold text-slate-800 dark:text-slate-100 text-sm">${Number(activeDeal.value).toLocaleString()}</span>
                  </div>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}

      <DealModal open={modalOpen} onClose={() => setModalOpen(false)} defaultStage={defaultStage} />
    </div>
  )
}
