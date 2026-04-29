import { formatKRW, formatForeign, toKRW } from '../utils/currency'

export default function SummaryCards({ trip }) {
  const totalSpent = trip.expenses.reduce((sum, e) => sum + toKRW(e.amount, trip), 0)
  const available = trip.budget - totalSpent
  const isOver = available < 0
  const rawPercent = trip.budget > 0 ? (totalSpent / trip.budget) * 100 : 0
  const barPercent = Math.min(rawPercent, 100)

  const barColor = rawPercent >= 100 ? 'bg-red-500' : rawPercent >= 80 ? 'bg-amber-400' : 'bg-blue-500'

  const totalForeign =
    trip.isAbroad && trip.currency
      ? trip.expenses.reduce((sum, e) => sum + e.amount, 0)
      : null

  return (
    <div className="bg-white rounded-[14px] shadow-sm border border-gray-200 overflow-hidden">
      <div className="grid grid-cols-3 divide-x divide-gray-100">
        <SummaryCol
          label="전체 예산"
          value={formatKRW(trip.budget)}
        />
        <SummaryCol
          label="사용 금액"
          value={formatKRW(totalSpent)}
          sub={totalForeign !== null ? formatForeign(totalForeign, trip.currency) : `${Math.round(rawPercent)}% 소진`}
        />
        <SummaryCol
          label="가용 금액"
          value={(isOver ? '−' : '') + formatKRW(Math.abs(available))}
          sub={isOver ? '예산 초과!' : `잔여 ${Math.round(100 - rawPercent)}%`}
          valueClass={isOver ? 'text-red-500' : 'text-emerald-600'}
          subClass={isOver ? 'text-red-400 font-semibold' : 'text-gray-400'}
        />
      </div>

      <div className="px-4 pb-4 pt-2">
        <div className="flex justify-between text-[11px] text-gray-400 mb-1.5">
          <span>{Math.round(rawPercent)}% 사용</span>
          <span>{formatKRW(totalSpent)} / {formatKRW(trip.budget)}</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${barPercent}%` }}
          />
        </div>
        {isOver && (
          <p className="text-xs text-red-400 mt-2 text-center font-medium">
            예산을 {formatKRW(Math.abs(available))} 초과했습니다
          </p>
        )}
      </div>
    </div>
  )
}

function SummaryCol({ label, value, sub, valueClass = 'text-gray-900', subClass = 'text-gray-400' }) {
  return (
    <div className="flex flex-col items-center py-4 px-2 gap-0.5">
      <span className="text-[10px] font-medium text-gray-400 mb-0.5">{label}</span>
      <span className={`text-sm font-extrabold leading-tight text-center ${valueClass}`}>{value}</span>
      {sub && <span className={`text-[10px] mt-0.5 ${subClass}`}>{sub}</span>}
    </div>
  )
}
