import { useSearchParams } from 'react-router-dom'
import { decodeTrip } from '../utils/share'
import SummaryCards from '../components/SummaryCards'
import CategoryChart from '../components/CategoryChart'
import ExpenseList from '../components/ExpenseList'

export default function ShareView() {
  const [params] = useSearchParams()
  const encoded = params.get('data')

  let trip = null
  let error = null

  try {
    if (encoded) trip = decodeTrip(encoded)
    else error = '공유 링크가 올바르지 않습니다.'
  } catch {
    error = '링크 데이터를 읽을 수 없습니다.'
  }

  if (error || !trip) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-gray-400">
        <p className="text-sm">{error ?? '링크를 확인해주세요.'}</p>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="px-4 py-5 border-b border-gray-100 bg-white">
        <span className="text-xs text-blue-500 font-medium bg-blue-50 px-2 py-0.5 rounded-full">
          공유된 여행
        </span>
        <h1 className="font-bold text-gray-900 text-lg mt-2">{trip.name}</h1>
        <p className="text-xs text-gray-400 mt-0.5">
          {trip.destination} · {trip.startDate} ~ {trip.endDate}
          {trip.isAbroad && ` · ${trip.currency}`}
        </p>
      </div>

      <div className="px-4 py-4 space-y-4">
        <SummaryCards trip={trip} />
        {trip.expenses.length > 0 && (
          <CategoryChart expenses={trip.expenses} trip={trip} />
        )}
        <ExpenseList trip={trip} mode="date" readOnly />
      </div>
    </div>
  )
}
