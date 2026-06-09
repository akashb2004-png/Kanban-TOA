const PRIORITY_BADGE = {
  high:   'bg-red-100 text-red-700 border border-red-200',
  medium: 'bg-amber-100 text-amber-700 border border-amber-200',
  low:    'bg-green-100 text-green-700 border border-green-200',
}

const PRIORITY_DOT = {
  high:   'bg-red-500',
  medium: 'bg-amber-500',
  low:    'bg-green-500',
}

function formatDate(str) {
  if (!str) return null
  // Parse as local date to avoid timezone shifts
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function isOverdue(str) {
  if (!str) return false
  const [y, m, d] = str.split('-').map(Number)
  const today = new Date(); today.setHours(0,0,0,0)
  return new Date(y, m - 1, d) < today
}

export default function CardDisplay({ card, onEdit, onDelete, isOverlay = false }) {
  const overdue = isOverdue(card.due_date)
  const label = s => s.charAt(0).toUpperCase() + s.slice(1)

  return (
    <div
      className={`
        bg-white rounded-lg border border-gray-100 p-3
        ${isOverlay
          ? 'shadow-2xl rotate-1 scale-105 cursor-grabbing'
          : 'shadow-sm hover:shadow-md cursor-grab group transition-shadow'}
      `}
    >
      {/* Title */}
      <p className="text-sm font-medium text-gray-800 leading-snug mb-2">{card.title}</p>

      {/* Description */}
      {card.description && (
        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-2">
          {card.description}
        </p>
      )}

      {/* Tags row */}
      <div className="flex flex-wrap items-center gap-1.5">
        {card.priority && (
          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_BADGE[card.priority]}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[card.priority]}`} />
            {label(card.priority)}
          </span>
        )}

        {card.due_date && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            overdue ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
          }`}>
            {overdue && '⚠ '}{formatDate(card.due_date)}
          </span>
        )}
      </div>

      {/* Assignee + actions */}
      <div className="flex items-center justify-between mt-2">
        {card.assignee ? (
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-white text-[10px] font-semibold flex-shrink-0">
              {card.assignee.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-gray-500 truncate max-w-[100px]">{card.assignee}</span>
          </div>
        ) : <span />}

        {!isOverlay && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onPointerDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); onEdit() }}
              className="text-[11px] text-gray-400 hover:text-blue-500 transition-colors px-1 py-0.5 rounded"
            >
              Edit
            </button>
            <span className="text-gray-200 text-xs">·</span>
            <button
              onPointerDown={e => e.stopPropagation()}
              onClick={e => { e.stopPropagation(); onDelete() }}
              className="text-[11px] text-gray-400 hover:text-red-500 transition-colors px-1 py-0.5 rounded"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
