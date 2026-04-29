import { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import useTripStore from '../store/tripStore'
import { CATEGORY_CONFIG } from '../utils/categories'
import { formatKRW, getCurrencySymbol } from '../utils/currency'

const LAST_CATEGORY_KEY = 'tripcost-last-category'

function toLocalDateStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getDefaultDate(trip) {
  const today = toLocalDateStr(new Date())
  if (today >= trip.startDate && today <= trip.endDate) return today
  return trip.startDate
}

function getDayLabel(dateStr, trip) {
  if (!dateStr || !trip.startDate) return ''
  const [sy, sm, sd] = trip.startDate.split('-').map(Number)
  const [dy, dm, dd] = dateStr.split('-').map(Number)
  const diff = Math.round((new Date(dy, dm - 1, dd) - new Date(sy, sm - 1, sd)) / 86400000)
  return `Day ${diff + 1} (${String(dm).padStart(2, '0')}.${String(dd).padStart(2, '0')})`
}

function getRecentTitles(expenses, category, n = 4) {
  const seen = new Set()
  const result = []
  for (let i = expenses.length - 1; i >= 0; i--) {
    const e = expenses[i]
    if (e.category === category && e.title && !seen.has(e.title)) {
      seen.add(e.title)
      result.push(e.title)
      if (result.length >= n) break
    }
  }
  return result
}

export default function ExpenseForm() {
  const { id, expenseId } = useParams()
  const navigate = useNavigate()
  const trip = useTripStore((s) => s.trips.find((t) => t.id === id))
  const addExpense = useTripStore((s) => s.addExpense)
  const updateExpense = useTripStore((s) => s.updateExpense)

  const existing = expenseId ? trip?.expenses.find((e) => e.id === expenseId) : null
  const isEdit = !!existing

  const today = toLocalDateStr(new Date())
  const yesterday = toLocalDateStr(new Date(Date.now() - 86400000))

  const defaultCategory =
    existing?.category ??
    localStorage.getItem(LAST_CATEGORY_KEY) ??
    trip?.expenses.at(-1)?.category ??
    'food'

  const [date, setDate] = useState(existing?.date ?? getDefaultDate(trip ?? { startDate: today, endDate: today }))
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [category, setCategory] = useState(defaultCategory)
  const [title, setTitle] = useState(existing?.title ?? '')
  const [amountStr, setAmountStr] = useState(existing?.amount ? String(existing.amount) : '')
  const [memo, setMemo] = useState(existing?.memo ?? '')
  const [toast, setToast] = useState(null)
  const [addCount, setAddCount] = useState(0)

  const dateInputRef = useRef(null)

  if (!trip) return null

  const symbol = trip.isAbroad ? getCurrencySymbol(trip.currency) : '₩'
  const amount = parseFloat(amountStr) || 0
  const krwPreview =
    trip.isAbroad && amount > 0 && trip.exchangeRate
      ? formatKRW(amount * trip.exchangeRate)
      : null

  const suggestions = getRecentTitles(trip.expenses, category)

  function handleDateQuick(d) {
    if (d >= trip.startDate && d <= trip.endDate) {
      setDate(d)
      setShowDatePicker(false)
    }
  }

  function handleCategoryChange(cat) {
    setCategory(cat)
    localStorage.setItem(LAST_CATEGORY_KEY, cat)
  }

  function numpadPress(key) {
    if (key === '⌫') {
      setAmountStr((s) => s.slice(0, -1))
    } else if (key === '.') {
      setAmountStr((s) => (s.includes('.') ? s : s + '.'))
    } else {
      setAmountStr((s) => (s === '' || s === '0' ? key : s + key))
    }
  }

  function handleAdd() {
    if (!title.trim() || amount <= 0) return
    addExpense(id, {
      id: crypto.randomUUID(),
      date,
      category,
      title: title.trim(),
      amount,
      memo: memo.trim(),
    })
    localStorage.setItem(LAST_CATEGORY_KEY, category)
    const next = addCount + 1
    setAddCount(next)
    setAmountStr('')
    setTitle('')
    setMemo('')
    setToast(`${next}건 추가됨`)
    setTimeout(() => setToast(null), 2000)
  }

  function handleEditSubmit() {
    if (!title.trim() || amount <= 0) return
    updateExpense(id, existing.id, { ...existing, date, category, title: title.trim(), amount, memo: memo.trim() })
    navigate(-1)
  }

  return (
    <div className="max-w-lg mx-auto min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500"
          >
            ←
          </button>
          <h1 className="font-semibold text-gray-900">{isEdit ? '지출 수정' : '지출 추가'}</h1>
          {!isEdit && addCount > 0 && (
            <span className="ml-auto text-xs text-blue-500 font-medium">{addCount}건 추가됨</span>
          )}
        </div>
      </div>

      {/* Scrollable form area — padding-bottom leaves space for fixed numpad */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-[370px] space-y-5">

        {/* 날짜 */}
        <section>
          <p className="text-xs font-medium text-gray-500 mb-2">날짜</p>
          <div className="flex items-center gap-2 flex-wrap">
            <DateQuickBtn
              label="어제"
              active={date === yesterday}
              disabled={yesterday < trip.startDate || yesterday > trip.endDate}
              onClick={() => handleDateQuick(yesterday)}
            />
            <DateQuickBtn
              label="오늘"
              active={date === today}
              disabled={today < trip.startDate || today > trip.endDate}
              onClick={() => handleDateQuick(today)}
            />
            <button
              type="button"
              onClick={() => setShowDatePicker((v) => !v)}
              className="px-3 py-2 text-sm rounded-xl border border-gray-200 bg-white text-gray-500 hover:border-gray-300 transition-colors"
            >
              직접 선택 ▾
            </button>
            <span className="ml-auto text-xs text-gray-400 whitespace-nowrap">
              {getDayLabel(date, trip)}
            </span>
          </div>
          {showDatePicker && (
            <input
              ref={dateInputRef}
              autoFocus
              type="date"
              className="mt-2 w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-400 bg-white"
              value={date}
              min={trip.startDate}
              max={trip.endDate}
              onChange={(e) => { setDate(e.target.value); setShowDatePicker(false) }}
            />
          )}
        </section>

        {/* 카테고리 */}
        <section>
          <p className="text-xs font-medium text-gray-500 mb-2">카테고리</p>
          <div className="grid grid-cols-5 gap-1.5">
            {Object.entries(CATEGORY_CONFIG).map(([key, { label, icon }]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleCategoryChange(key)}
                className={`flex flex-col items-center justify-center gap-1 py-3 rounded-2xl border text-xs font-medium transition-all min-h-[60px] ${
                  category === key
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-blue-200'
                }`}
              >
                <span className="text-xl leading-none">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* 항목명 */}
        <section>
          <p className="text-xs font-medium text-gray-500 mb-2">항목명</p>
          {suggestions.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTitle(s)}
                  className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                    title === s
                      ? 'bg-blue-50 border-blue-300 text-blue-700'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <input
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-400 bg-white transition-colors"
            placeholder="예: 편의점, 지하철"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </section>

        {/* 메모 */}
        <section>
          <p className="text-xs font-medium text-gray-500 mb-2">메모 (선택)</p>
          <input
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-400 bg-white transition-colors"
            placeholder="간단한 메모"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />
        </section>
      </div>

      {/* 금액 입력 + 숫자패드 (하단 고정) */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="max-w-lg mx-auto px-4 pt-3 pb-4">
          {/* 금액 표시 */}
          <div className="text-right px-1 mb-2">
            <span className="text-3xl font-bold text-gray-900 font-mono tracking-tight">
              {symbol} {amountStr || '0'}
            </span>
            {krwPreview && (
              <div className="text-sm text-gray-400 mt-0.5">≈ {krwPreview}</div>
            )}
          </div>

          {/* 숫자패드 */}
          <div className="grid grid-cols-3 gap-1.5 mb-1.5">
            {['7','8','9','4','5','6','1','2','3','.','0','⌫'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => numpadPress(k)}
                className="h-11 rounded-xl bg-gray-50 text-gray-800 text-lg font-medium hover:bg-gray-100 active:bg-gray-200 transition-colors"
              >
                {k}
              </button>
            ))}
          </div>

          {/* 추가 / 수정 버튼 */}
          <button
            type="button"
            onClick={isEdit ? handleEditSubmit : handleAdd}
            disabled={!title.trim() || amount <= 0}
            className="w-full h-12 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 disabled:opacity-40 transition-colors"
          >
            {isEdit ? '수정 완료' : '추가하기'}
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm px-4 py-2 rounded-full shadow-lg pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  )
}

function DateQuickBtn({ label, active, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`px-3 py-2 text-sm rounded-xl border font-medium transition-colors ${
        active
          ? 'bg-blue-600 text-white border-blue-600'
          : disabled
          ? 'border-gray-100 text-gray-300 bg-white cursor-not-allowed'
          : 'border-gray-200 text-gray-600 bg-white hover:border-gray-300'
      }`}
    >
      {label}{active ? ' ●' : ''}
    </button>
  )
}
