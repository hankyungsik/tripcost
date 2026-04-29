import { formatKRW, toKRW } from '../utils/currency'

export default function TripCard({ trip, onClick }) {
  const totalSpent = trip.expenses.reduce((sum, e) => sum + toKRW(e.amount, trip), 0)
  const rawPercent = trip.budget > 0 ? (totalSpent / trip.budget) * 100 : 0
  const barPercent = Math.min(rawPercent, 100)
  const isOver = totalSpent > trip.budget

  const barColor = rawPercent >= 100 ? 'bg-red-500' : rawPercent >= 80 ? 'bg-amber-400' : 'bg-blue-500'

  const nights =
    trip.startDate && trip.endDate
      ? Math.round((new Date(trip.endDate) - new Date(trip.startDate)) / 86400000)
      : 0

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow active:scale-[0.99]"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0">
          <h2 className="font-bold text-gray-900 text-base truncate">{trip.name}</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {trip.destination} · {trip.startDate} ~ {trip.endDate}
            {nights > 0 && ` (${nights}박)`}
          </p>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ml-2 font-medium ${
          trip.isAbroad ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
        }`}>
          {trip.isAbroad ? `🌏 ${trip.currency}` : '🇰🇷 국내'}
        </span>
      </div>

      <div className="flex justify-between text-xs mb-1.5">
        <span className="font-semibold text-gray-800">
          {formatKRW(totalSpent)} 사용
          {isOver && <span className="text-red-500 ml-1 font-medium">(초과)</span>}
        </span>
        <span className="text-gray-400">/ {formatKRW(trip.budget)}</span>
      </div>

      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${barPercent}%` }}
        />
      </div>

      <div className="flex justify-between text-xs text-gray-400 mt-1.5">
        <span>{Math.round(rawPercent)}% 사용</span>
        <span>{trip.expenses.length}건</span>
      </div>
    </div>
  )
}
