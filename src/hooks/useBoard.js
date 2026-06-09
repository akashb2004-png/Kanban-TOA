import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useBoard() {
  const [columns, setColumns] = useState([])
  const [cards, setCards] = useState({})   // { [columnId]: Card[] }
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()

    const channel = supabase
      .channel('board-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cards' },
        handleRealtimeEvent,
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  async function fetchData() {
    setLoading(true)

    const [{ data: colData, error: colErr }, { data: cardData, error: cardErr }] =
      await Promise.all([
        supabase.from('columns').select('*').order('position'),
        supabase.from('cards').select('*').order('position'),
      ])

    if (colErr || cardErr) {
      console.error('Fetch error:', colErr ?? cardErr)
      setLoading(false)
      return
    }

    setColumns(colData ?? [])

    const grouped = {}
    for (const col of (colData ?? [])) grouped[col.id] = []
    for (const card of (cardData ?? [])) {
      if (grouped[card.column_id]) grouped[card.column_id].push(card)
    }
    setCards(grouped)
    setLoading(false)
  }

  function handleRealtimeEvent({ eventType, new: newRec, old: oldRec }) {
    setCards(prev => {
      const next = { ...prev }

      if (eventType === 'INSERT') {
        const colId = newRec.column_id
        const already = (next[colId] ?? []).some(c => c.id === newRec.id)
        if (!already) {
          const updated = [...(next[colId] ?? []), newRec]
          updated.sort((a, b) => a.position - b.position)
          next[colId] = updated
        }
        return next
      }

      if (eventType === 'UPDATE') {
        const newColId = newRec.column_id
        // Remove from whichever column currently holds it
        for (const colId of Object.keys(next)) {
          next[colId] = (next[colId] ?? []).filter(c => c.id !== newRec.id)
        }
        // Insert into correct column, sorted by position
        const updated = [...(next[newColId] ?? []), newRec]
        updated.sort((a, b) => a.position - b.position)
        next[newColId] = updated
        return next
      }

      if (eventType === 'DELETE') {
        for (const colId of Object.keys(next)) {
          next[colId] = (next[colId] ?? []).filter(c => c.id !== oldRec.id)
        }
        return next
      }

      return prev
    })
  }

  const addCard = useCallback(async (columnId, cardData) => {
    const position = (cards[columnId] ?? []).length

    const { data, error } = await supabase
      .from('cards')
      .insert({ ...cardData, column_id: columnId, position })
      .select()
      .single()

    if (error) { console.error('addCard:', error); return null }

    setCards(prev => ({
      ...prev,
      [columnId]: [...(prev[columnId] ?? []), data],
    }))
    return data
  }, [cards])

  const updateCard = useCallback(async (cardId, updates) => {
    const { data, error } = await supabase
      .from('cards')
      .update(updates)
      .eq('id', cardId)
      .select()
      .single()

    if (error) { console.error('updateCard:', error); return }

    setCards(prev => {
      const next = { ...prev }
      for (const colId of Object.keys(next)) {
        next[colId] = next[colId].map(c => c.id === cardId ? data : c)
      }
      return next
    })
  }, [])

  const deleteCard = useCallback(async (cardId, columnId) => {
    setCards(prev => ({
      ...prev,
      [columnId]: (prev[columnId] ?? []).filter(c => c.id !== cardId),
    }))

    const { error } = await supabase.from('cards').delete().eq('id', cardId)
    if (error) console.error('deleteCard:', error)
  }, [])

  // Persist ordered cards: updates column_id + position for each card in the list
  const savePositions = useCallback(async (columnId, orderedCards) => {
    if (!orderedCards.length) return
    await Promise.all(
      orderedCards.map((card, index) =>
        supabase
          .from('cards')
          .update({ position: index, column_id: columnId })
          .eq('id', card.id),
      ),
    )
  }, [])

  return { columns, cards, setCards, loading, addCard, updateCard, deleteCard, savePositions }
}
