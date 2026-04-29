import { useNavigate } from 'react-router-dom'
import useTripStore from '../store/tripStore'
import { CATEGORY_CONFIG } from '../utils/categories'
import { formatKRW, formatForeign, toKRW } from '../utils/currency'

function groupBy(expenses, key) {
  const groups = {}
  expenses.forEach((e) => {
    const k = e[key]
    if (!groups[k]) groups[k] = []
    groups[k].push(e)
  })
  return Object.entries(groups)
}

export default function ExpenseList({ trip, mode = 'date', readOnly = false }) {
  const { expenses } = trip
  const deleteExpense = useTripStore((s) => s.deleteExpense)
  const navigate = useNavigate()

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-3 opacity-25">🧾</div>
        <p className="text-sm text-gray-400">
          지출 내역이 없습니다.{!readOnly && ' + 버튼으로 추가하세요.'}
        </p>
      </div>
    )
  }

  const groups =
    mode === 'date'
      ? groupBy(expenses, 'date').sort(([a], [b]) => a.localeCompare(b))
      : groupBy(expenses, 'category')

  return (
    <div className="space-y-5">
      {groups.map(([key, items]) => {
        const groupTotal = items.reduce((s, e) => s + toKRW(e.amount, trip), 0)
        const cat = mode === 'category' ? CATEGORY_CONFIG[key] : null
        const groupLabel =
          mode === 'date'
            ? key
            : cat
            ? `${cat.icon} ${cat.label}`
            : key

        return (
          <div key={key}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-gray-500 tracking-wide uppercase">
                {groupLabel}
              </span>
              <span className="text-xs font-semibold text-gray-500">{formatKRW(groupTotal)}</span>
            </div>
            <div className="space-y-2">
              {items.map((expense) => (
                <ExpenseItem
                  key={expense.id}
                  expense={expense}
                  trip={trip}
                  showCategory={mode === 'date'}
                  readOnly={readOnly}
                  onEdit={() => navigate(`/trips/${trip.id}/edit/${expense.id}`)}
                  onDelete={() => {
                    if (confirm(`"${expense.title}" 항목을 삭제할까요?`))
                      deleteExpense(trip.id, expense.id)
                  }}
                />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function ExpenseItem({ expense, trip, showCategory, readOnly, onEdit, onDelete }) {
  const cat = CATEGORY_CONFIG[expense.category]
  const krw = toKRW(expense.amount, trip)

  return (
    <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <span className="font-semibold text-sm text-gray-900 truncate">{expense.title}</span>
          {showCategory && cat && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded-md shrink-0 font-semibold ${cat.bg}`}>
              {cat.icon} {cat.label}
            </span>
          )}
        </div>
        {expense.memo && (
          <p className="text-xs text-gray-400 truncate">{expense.memo}</p>
        )}
      </div>

      <div className="text-right shrink-0">
        <p className="text-sm font-bold text-gray-900">{formatKRW(krw)}</p>
        {trip.isAbroad && trip.currency && (
          <p className="text-xs text-gray-400 mt-0.5">
            {formatForeign(expense.amount, trip.currency)}
          </p>
        )}
      </div>

      {!readOnly && (
        <div className="flex flex-col gap-1.5 ml-1 shrink-0">
          <button onClick={onEdit} className="text-xs text-blue-500 hover:text-blue-700 leading-none font-medium">
            수정
          </button>
          <button onClick={onDelete} className="text-xs text-red-400 hover:text-red-600 leading-none font-medium">
            삭제
          </button>
        </div>
      )}
    </div>
  )
}
