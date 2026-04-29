import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import TripDetail from './pages/TripDetail'
import ExpenseForm from './pages/ExpenseForm'
import ExpenseManager from './pages/ExpenseManager'
import ShareView from './pages/ShareView'
import useTripStore from './store/tripStore'

export default function App() {
  const init = useTripStore((s) => s.init)
  const initialized = useTripStore((s) => s.initialized)

  useEffect(() => { init() }, [])

  if (!initialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-sm text-gray-400">불러오는 중...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/trips/:id" element={<TripDetail />} />
        <Route path="/trips/:id/expenses" element={<ExpenseManager />} />
        <Route path="/trips/:id/add" element={<ExpenseForm />} />
        <Route path="/trips/:id/edit/:expenseId" element={<ExpenseForm />} />
        <Route path="/share" element={<ShareView />} />
      </Routes>
    </div>
  )
}
