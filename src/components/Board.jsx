import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import Column from './Column'
import CardDisplay from './CardDisplay'

export default function Board({
  columns, cards, setCards, loading,
  addCard, updateCard, deleteCard, savePositions,
  filters,
}) {
  const [activeCard, setActiveCard]           = useState(null)
  const [dragOriginColId, setDragOriginColId] = useState(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  // Given a draggable id, return the column id that owns it (card or column itself)
  function findColId(id) {
    if (columns.some(c => c.id === id)) return id
    for (const [colId, colCards] of Object.entries(cards)) {
      if (colCards.some(c => c.id === id)) return colId
    }
    return null
  }

  // Apply priority/assignee filters without touching the underlying state
  function visibleCards(colId) {
    return (cards[colId] ?? []).filter(card => {
      if (filters.priority && card.priority !== filters.priority)   return false
      if (filters.assignee && card.assignee !== filters.assignee)   return false
      return true
    })
  }

  // ── Drag handlers ──────────────────────────────────────────────────────────

  function handleDragStart({ active }) {
    const colId = findColId(active.id)
    setDragOriginColId(colId)
    setActiveCard((cards[colId] ?? []).find(c => c.id === active.id) ?? null)
  }

  function handleDragOver({ active, over }) {
    if (!over) return
    const activeColId = findColId(active.id)
    const overColId   = findColId(over.id)
    if (!activeColId || !overColId || activeColId === overColId) return

    setCards(prev => {
      const fromCards = [...(prev[activeColId] ?? [])]
      const toCards   = [...(prev[overColId]   ?? [])]
      const cardIdx   = fromCards.findIndex(c => c.id === active.id)
      if (cardIdx === -1) return prev

      const movingCard = { ...fromCards[cardIdx], column_id: overColId }
      const overIdx    = toCards.findIndex(c => c.id === over.id)
      const insertAt   = overIdx >= 0 ? overIdx : toCards.length

      return {
        ...prev,
        [activeColId]: fromCards.filter(c => c.id !== active.id),
        [overColId]:   [
          ...toCards.slice(0, insertAt),
          movingCard,
          ...toCards.slice(insertAt),
        ],
      }
    })
  }

  async function handleDragEnd({ active, over }) {
    setActiveCard(null)
    if (!over) { setDragOriginColId(null); return }

    const currentColId = findColId(active.id)
    if (!currentColId) { setDragOriginColId(null); return }

    const crossColumn = dragOriginColId !== currentColId

    if (!crossColumn) {
      // Same column — may need final reorder
      const colCards = [...(cards[currentColId] ?? [])]
      const fromIdx  = colCards.findIndex(c => c.id === active.id)
      const toIdx    = colCards.findIndex(c => c.id === over.id)

      if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
        const reordered = arrayMove(colCards, fromIdx, toIdx)
        setCards(prev => ({ ...prev, [currentColId]: reordered }))
        await savePositions(currentColId, reordered)
      } else {
        // No reorder needed but persist positions (no-op if already correct)
        await savePositions(currentColId, colCards)
      }
    } else {
      // Cross-column — optimistic state already applied in onDragOver; persist both columns
      await Promise.all([
        savePositions(currentColId,   cards[currentColId]   ?? []),
        savePositions(dragOriginColId, cards[dragOriginColId] ?? []),
      ])
    }

    setDragOriginColId(null)
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex items-center justify-center h-72">
        <div className="flex items-center gap-3 text-gray-400">
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 border-t-blue-500 animate-spin" />
          <span className="text-sm">Loading board…</span>
        </div>
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-5 overflow-x-auto pb-6 min-h-[calc(100vh-120px)]">
        {columns.map(col => (
          <Column
            key={col.id}
            column={col}
            cards={visibleCards(col.id)}
            totalCount={(cards[col.id] ?? []).length}
            onAddCard={addCard}
            onUpdateCard={updateCard}
            onDeleteCard={deleteCard}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
        {activeCard
          ? <div className="w-[280px]"><CardDisplay card={activeCard} isOverlay /></div>
          : null}
      </DragOverlay>
    </DndContext>
  )
}
