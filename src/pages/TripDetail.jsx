import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import useTripStore from '../store/tripStore'
import SummaryCards from '../components/SummaryCards'
import CategoryChart from '../components/CategoryChart'
import ExpenseList from '../components/ExpenseList'
import TripForm from '../components/TripForm'
import { fetchExchangeRate } from '../utils/currency'
import { encodeTrip } from '../utils/share'

export default function TripDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const trip = useTripStore((s) => s.trips.find((t) => t.id === id))
  const updateTrip = useTripStore((s) => s.updateTrip)
  const deleteTrip = useTripStore((s) => s.deleteTrip)

  const [tab, setTab] = useState('date')
  const [showEdit, setShowEdit] = useState(false)
  const [rateStatus, setRateStatus] = useState(null)

  useEffect(() => {
    if (!trip?.isAbroad || !trip.currency) return
    setRateStatus('loading')
    fetchExchangeRate(trip.currency)
      .then((rate) => { updateTrip(id, { exchangeRate: rate }); setRateStatus('ok') })
      .catch(() => setRateStatus('fail'))
  }, [id])

  if (!trip) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center text-gray-400">
        <p className="text-sm">여행을 찾을 수 없습니다.</p>
        <button className="mt-4 text-blue-500 text-sm font-medium" onClick={() => navigate('/')}>
          홈으로
        </button>
      </div>
    )
  }

  function handleDelete() {
    if (!confirm(`"${trip.name}" 여행을 삭제하시겠습니까?`)) return
    deleteTrip(id)
    navigate('/')
  }

  function handleShare() {
    const encoded = encodeTrip(trip)
    const url = `${window.location.origin}/share?data=${encoded}`
    navigator.clipboard
      .writeText(url)
      .then(() => alert('공유 링크가 복사되었습니다!'))
      .catch(() => prompt('아래 링크를 복사하세요:', url))
  }

  return (
    <div className="max-w-lg mx-auto pb-28">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gray-50/95 backdrop-blur px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/')}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 shrink-0"
          >
            ←
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-gray-900 truncate">{trip.name}</h1>
            <p className="text-xs text-gray-400 truncate">
              {trip.destination} · {trip.startDate} ~ {trip.endDate}
            </p>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            {trip.isAbroad && (
              <RateChip status={rateStatus} rate={trip.exchangeRate} currency={trip.currency} />
            )}
            <button onClick={handleShare} className="text-xs font-medium text-blue-500 px-2 py-1.5 rounded-lg hover:bg-blue-50 transition-colors">
              공유
            </button>
            <button onClick={() => setShowEdit(true)} className="text-xs font-medium text-gray-500 px-2 py-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              수정
            </button>
            <button onClick={handleDelete} className="text-xs font-medium text-red-400 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
              삭제
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        <SummaryCards trip={trip} />

        {trip.expenses.length > 0 && (
          <CategoryChart expenses={trip.expenses} trip={trip} />
        )}

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-[11px]">
          {[
            { key: 'date', label: '날짜별' },
            { key: 'category', label: '카테고리별' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 py-1.5 text-xs rounded-lg font-semibold transition-all ${
                tab === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <ExpenseList trip={trip} mode={tab} />

        {trip.expenses.length > 0 && (
          <button
            onClick={() => navigate(`/trips/${id}/expenses`)}
            className="w-full py-3 border border-gray-200 rounded-xl text-sm text-gray-500 hover:bg-gray-50 transition-colors font-medium"
          >
            지출 전체 관리 (수정 · 삭제) →
          </button>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => navigate(`/trips/${id}/add`)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-500 text-white rounded-full text-3xl shadow-[0_4px_16px_rgba(59,130,246,0.45)] hover:bg-blue-600 flex items-center justify-center transition-colors"
        aria-label="지출 추가"
      >
        +
      </button>

      {showEdit && <TripForm existing={trip} onClose={() => setShowEdit(false)} />}
    </div>
  )
}

function RateChip({ status, rate, currency }) {
  if (status === 'loading')
    return <span className="text-[11px] text-gray-400 px-2 py-1">환율 조회 중...</span>
  if (status === 'fail')
    return <span className="text-[11px] text-amber-500 px-2 py-1 font-medium">환율 오류</span>
  if (status === 'ok' && rate)
    return (
      <span className="text-[11px] text-gray-400 px-2 py-1">
        1{currency}=₩{rate.toFixed(1)}
      </span>
    )
  return null
}
