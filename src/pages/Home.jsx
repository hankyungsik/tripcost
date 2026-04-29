import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useTripStore from '../store/tripStore'
import TripCard from '../components/TripCard'
import TripForm from '../components/TripForm'

export default function Home() {
  const [showForm, setShowForm] = useState(false)
  const trips = useTripStore((s) => s.trips)
  const navigate = useNavigate()

  return (
    <div className="max-w-lg mx-auto px-4 pb-24 min-h-screen">
      <div className="pt-10 pb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">TripCost</h1>
          <p className="text-xs text-gray-400 mt-0.5">여행 예산 관리</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors shadow-sm"
        >
          + 새 여행
        </button>
      </div>

      {trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="text-5xl mb-4 opacity-30">✈️</div>
          <p className="text-sm font-semibold text-gray-500 mb-1.5">아직 여행이 없습니다</p>
          <p className="text-xs text-gray-400 mb-6">새 여행을 만들어 예산을 관리하세요</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors"
          >
            첫 여행 추가하기
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} onClick={() => navigate(`/trips/${trip.id}`)} />
          ))}
        </div>
      )}

      {showForm && <TripForm onClose={() => setShowForm(false)} />}
    </div>
  )
}
