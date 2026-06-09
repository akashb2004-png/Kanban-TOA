import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import KanbanCard from './KanbanCard'
import CardModal from './CardModal'

const COLUMN_COLOR = {
  'Backlog':     'bg-gray-400',
  'In Progress': 'bg-blue-500',
  'In Review':   'bg-amber-500',
  'Done':        'bg-emerald-500',
}

const COLUMN_COUNT_COLOR = {
  'Backlog':     'bg-gray-100 text-gray-600',
  'In Progress': 'bg-blue-100 text-blue-700',
  'In Review':   'bg-amber-100 text-amber-700',
  'Done':        'bg-emerald-100 text-emerald-700',
}

export default function Column({ column, cards, totalCount, onAddCard, onUpdateCard, onDeleteCard }) {
  const [showAdd, setShowAdd]   = useState(false)
  const [editing, setEditing]   = useState(null)

  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  const dotColor   = COLUMN_COLOR[column.title]   ?? 'bg-gray-400'
  const countColor = COLUMN_COUNT_COLOR[column.title] ?? 'bg-gray-100 text-gray-600'

  async function handleAdd(data) {
    await onAddCard(column.id, data)
    setShowAdd(false)
  }

  async function handleEdit(data) {
    await onUpdateCard(editing.id, data)
    setEditing(null)
  }

  return (
    <>
      <div className="flex-shrink-0 w-[280px] flex flex-col">
        {/* Column header */}
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dotColor}`} />
            <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">
              {column.title}
            </span>
            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${countColor}`}>
              {totalCount}
            </span>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="w-6 h-6 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors text-lg leading-none"
            title={`Add card to ${column.title}`}
          >
            +
          </button>
        </div>

        {/* Drop zone */}
        <div
          ref={setNodeRef}
          className={`flex-1 flex flex-col gap-2.5 min-h-[300px] rounded-xl p-2 transition-colors ${
            isOver ? 'bg-blue-50 ring-2 ring-blue-200' : 'bg-gray-100/70'
          }`}
        >
          <SortableContext
            items={cards.map(c => c.id)}
            strategy={verticalListSortingStrategy}
          >
            {cards.map(card => (
              <KanbanCard
                key={card.id}
                card={card}
                onEdit={() => setEditing(card)}
                onDelete={() => onDeleteCard(card.id, card.column_id)}
              />
            ))}
          </SortableContext>

          {cards.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-8">
              <p className="text-sm text-gray-400">No cards here</p>
              <button
                onClick={() => setShowAdd(true)}
                className="text-xs text-blue-500 hover:text-blue-600 underline underline-offset-2"
              >
                Add one
              </button>
            </div>
          )}
        </div>
      </div>

      {showAdd && (
        <CardModal title="New Card" onSubmit={handleAdd} onClose={() => setShowAdd(false)} />
      )}
      {editing && (
        <CardModal
          title="Edit Card"
          initialData={editing}
          onSubmit={handleEdit}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}
