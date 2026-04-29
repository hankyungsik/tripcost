import { useState } from 'react'
import useTripStore from '../store/tripStore'
import { CURRENCIES, fetchExchangeRate, detectCurrency } from '../utils/currency'

const blank = {
  name: '',
  destination: '',
  isAbroad: false,
  currency: 'JPY',
  startDate: '',
  endDate: '',
  budget: '',
}

export default function TripForm({ onClose, existing }) {
  const [form, setForm] = useState(
    existing
      ? {
          name: existing.name,
          destination: existing.destination,
          isAbroad: existing.isAbroad,
          currency: existing.currency ?? 'JPY',
          startDate: existing.startDate,
          endDate: existing.endDate,
          budget: existing.budget,
        }
      : blank
  )
  const [loading, setLoading] = useState(false)
  const [rateError, setRateError] = useState(false)
  const addTrip = useTripStore((s) => s.addTrip)
  const updateTrip = useTripStore((s) => s.updateTrip)

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  function handleDestinationChange(val) {
    const detected = form.isAbroad ? detectCurrency(val) : null
    setForm((f) => ({ ...f, destination: val, ...(detected ? { currency: detected } : {}) }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (new Date(form.endDate) < new Date(form.startDate)) {
      alert('귀국일이 출발일보다 빠를 수 없습니다.')
      return
    }
    setLoading(true)
    setRateError(false)

    let exchangeRate = existing?.exchangeRate ?? 1
    if (form.isAbroad) {
      try {
        exchangeRate = await fetchExchangeRate(form.currency)
      } catch {
        setRateError(true)
        exchangeRate = existing?.exchangeRate ?? 1
      }
    }

    const trip = {
      id: existing?.id ?? crypto.randomUUID(),
      ...form,
      budget: Number(form.budget),
      exchangeRate,
      expenses: existing?.expenses ?? [],
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    }

    if (existing) {
      updateTrip(existing.id, trip)
    } else {
      addTrip(trip)
    }
    setLoading(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-end justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg rounded-t-3xl p-6 pb-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle bar */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-6" />

        <h2 className="text-base font-bold text-gray-900 mb-5">
          {existing ? '여행 수정' : '새 여행 만들기'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="여행 이름">
            <input
              className={input}
              placeholder="예: 도쿄 벚꽃 여행"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              required
            />
          </Field>

          <Field label="목적지">
            <input
              className={input}
              placeholder="예: 일본 도쿄"
              value={form.destination}
              onChange={(e) => handleDestinationChange(e.target.value)}
              required
            />
          </Field>

          <Field label="여행 구분">
            <div className="flex gap-2">
              {[
                { val: false, label: '🇰🇷 국내' },
                { val: true, label: '🌏 해외' },
              ].map(({ val, label }) => (
                <button
                  key={String(val)}
                  type="button"
                  onClick={() => {
                    const detected = val ? detectCurrency(form.destination) : null
                    setForm((f) => ({ ...f, isAbroad: val, ...(detected ? { currency: detected } : {}) }))
                  }}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                    form.isAbroad === val
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Field>

          {form.isAbroad && (
            <Field label={
              <span>
                현지 통화
                {detectCurrency(form.destination) === form.currency && (
                  <span className="text-blue-400 font-normal ml-1">· 자동 감지</span>
                )}
              </span>
            }>
              <select
                className={input}
                value={form.currency}
                onChange={(e) => set('currency', e.target.value)}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="여행 기간">
            <div className="flex gap-2">
              <input
                type="date"
                className={`${input} flex-1`}
                value={form.startDate}
                onChange={(e) => set('startDate', e.target.value)}
                required
              />
              <input
                type="date"
                className={`${input} flex-1`}
                value={form.endDate}
                min={form.startDate}
                onChange={(e) => set('endDate', e.target.value)}
                required
              />
            </div>
          </Field>

          <Field label="총 예산 (원화)">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₩</span>
              <input
                type="number"
                className={`${input} pl-7`}
                placeholder="0"
                value={form.budget}
                onChange={(e) => set('budget', e.target.value)}
                required
                min="0"
              />
            </div>
          </Field>

          {rateError && (
            <p className="text-xs text-amber-500 font-medium">⚠ 환율 조회에 실패했습니다. 이전 환율로 저장됩니다.</p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 disabled:opacity-50 transition-colors"
            >
              {loading ? '환율 조회 중...' : existing ? '저장' : '여행 만들기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const input =
  'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-900 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 bg-white'
