import { useState } from 'react'
import { useBoard } from './hooks/useBoard'
import Board from './components/Board'
import FilterBar from './components/FilterBar'

export default function App() {
  const board = useBoard()
  const [filters, setFilters] = useState({ priority: '', assignee: '' })

  const assignees = [...new Set(
    Object.values(board.cards).flat().map(c => c.assignee).filter(Boolean)
  )]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-screen-2xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-blue-500 rounded-md flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
              </svg>
            </div>
            <h1 className="text-base font-semibold text-gray-800 tracking-tight">TOA Kanban</h1>
          </div>
          <FilterBar filters={filters} setFilters={setFilters} assignees={assignees} />
        </div>
      </header>

      {/* Board */}
      <main className="max-w-screen-2xl mx-auto px-6 py-6">
        <Board {...board} filters={filters} />
      </main>
    </div>
  )
}
