export default function FilterBar({ filters, setFilters, assignees }) {
  const active = filters.priority || filters.assignee

  return (
    <div className="flex items-center gap-2">
      <select
        value={filters.priority}
        onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}
        className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
      >
        <option value="">All priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <select
        value={filters.assignee}
        onChange={e => setFilters(f => ({ ...f, assignee: e.target.value }))}
        className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
      >
        <option value="">All assignees</option>
        {assignees.map(a => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>

      {active && (
        <button
          onClick={() => setFilters({ priority: '', assignee: '' })}
          className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}
