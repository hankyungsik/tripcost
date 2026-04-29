import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import useTripStore from '../store/tripStore'
import { CATEGORY_CONFIG } from '../utils/categories'
import { formatKRW, formatForeign, toKRW } from '../utils/currency'

const ALL = 'all'

export default function ExpenseManager() {
  const { id } = useParams()
  const navigate = useNavigate()
  const trip = useTripStore((s) => s.trips.find((t) => t.id === id))
  const deleteExpense = useTripStore((s) => s.deleteExpense)

  const [filter, setFilter] = useState(ALL)
  const [search, setSearch] = useState('')

  if (!trip) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-gray-400">
        <p className="text-sm">여행을 찾을 수 없습니다.</p>
        <button className="mt-4 text-blue-500 text-sm font-medium" onClick={() => navigate('/')}>홈으로</button>
      </div>
    )
  }

  const totalSpent = trip.expenses.reduce((s, e) => s + toKRW(e.amount, trip), 0)

  const filtered = trip.expenses
    .filter((e) => filter === ALL || e.category === filter)
    .filter((e) =>
      search.trim() === '' ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      (e.memo ?? '').toLowerCase().includes(search.toLowerCase())
    )
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))

  function handleDelete(expense) {
    if (!confirm(`"${expense.title}" 항목을 삭제할까요?`)) return
    deleteExpense(trip.id, expense.id)
  }

  return (
    <div className="max-w-lg mx-auto pb-28 min-h-screen">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => navigate(`/trips/${id}`)}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 shrink-0"
          >
            ←
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-gray-900 text-base">지출 관리</h1>
            <p className="text-xs text-gray-400 truncate">{trip.name}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-extrabold text-gray-900">{formatKRW(totalSpent)}</p>
            <p className="text-xs text-gray-400">/ {formatKRW(trip.budget)}</p>
          </div>
        </div>

        <input
          className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 bg-gray-50 transition-all"
          placeholder="항목명 또는 메모 검색"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Category filter */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-none">
        <FilterChip label="전체" value={ALL} current={filter} count={trip.expenses.length} onClick={setFilter} />
        {Object.entries(CATEGORY_CONFIG).map(([key, { label, icon }]) => {
          const count = trip.expenses.filter((e) => e.category === key).length
          return (
            <FilterChip
              key={key}
              label={`${icon} ${label}`}
              value={key}
              current={filter}
              count={count}
              onClick={setFilter}
            />
          )
        })}
      </div>

      {/* Expense list */}
      <div className="px-4 space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-3xl mb-3 opacity-20">🔍</div>
            <p className="text-sm text-gray-400">
              {search || filter !== ALL ? '검색 결과가 없습니다.' : '지출 내역이 없습니다.'}
            </p>
            {!search && filter === ALL && (
              <button
                onClick={() => navigate(`/trips/${id}/add`)}
                className="mt-3 text-blue-500 text-sm font-semibold"
              >
                첫 지출 추가하기
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-400 font-medium">{filtered.length}건</p>
            {filtered.map((expense) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                trip={trip}
                onEdit={() => navigate(`/trips/${id}/edit/${expense.id}`)}
                onDelete={() => handleDelete(expense)}
              />
            ))}
          </>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate(`/trips/${id}/add`)}
        className="fixed bottom-6 right-6 flex items-center gap-2 bg-blue-500 text-white px-5 py-3.5 rounded-full shadow-[0_4px_16px_rgba(59,130,246,0.45)] hover:bg-blue-600 transition-colors text-sm font-semibold"
      >
        <span className="text-lg leading-none">+</span> 지출 추가
      </button>
    </div>
  )
}

function FilterChip({ label, value, current, count, onClick }) {
  const active = current === value
  return (
    <button
      onClick={() => onClick(value)}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors shrink-0 ${
        active
          ? 'bg-blue-500 text-white border-blue-500'
          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
      }`}
    >
      {label}
      <span className={`text-[10px] font-bold ${active ? 'text-blue-200' : 'text-gray-400'}`}>{count}</span>
    </button>
  )
}

function ExpenseRow({ expense, trip, onEdit, onDelete }) {
  const cat = CATEGORY_CONFIG[expense.category]
  const krw = toKRW(expense.amount, trip)

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-start gap-3 px-4 pt-4 pb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-xs text-gray-400">{expense.date}</span>
            {cat && (
              <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${cat.bg}`}>
                {cat.icon} {cat.label}
              </span>
            )}
          </div>
          <p className="font-semibold text-gray-900 text-sm">{expense.title}</p>
          {expense.memo && (
            <p className="text-xs text-gray-400 mt-0.5 truncate">{expense.memo}</p>
          )}
        </div>

        <div className="text-right shrink-0">
          <p className="font-bold text-gray-900 text-sm">{formatKRW(krw)}</p>
          {trip.isAbroad && trip.currency && (
            <p className="text-xs text-gray-400 mt-0.5">
              {formatForeign(expense.amount, trip.currency)}
            </p>
          )}
        </div>
      </div>

      <div className="flex border-t border-gray-100">
        <button
          onClick={onEdit}
          className="flex-1 py-2.5 text-xs font-semibold text-blue-500 hover:bg-blue-50 transition-colors"
        >
          수정
        </button>
        <div className="w-px bg-gray-100" />
        <button
          onClick={onDelete}
          className="flex-1 py-2.5 text-xs font-semibold text-red-400 hover:bg-red-50 transition-colors"
        >
          삭제
        </button>
      </div>
    </div>
  )
}
