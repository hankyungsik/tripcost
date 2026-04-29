import { create } from 'zustand'
import { supabase } from '../lib/supabase'

function rowToTrip(row, expenses = []) {
  return {
    id: row.id,
    name: row.name,
    destination: row.destination,
    isAbroad: row.is_abroad,
    currency: row.currency,
    exchangeRate: Number(row.exchange_rate),
    startDate: row.start_date,
    endDate: row.end_date,
    budget: row.budget,
    createdAt: row.created_at,
    expenses,
  }
}

function rowToExpense(row) {
  return {
    id: row.id,
    date: row.date,
    category: row.category,
    title: row.title,
    amount: Number(row.amount),
    memo: row.memo ?? undefined,
  }
}

function tripToRow(trip) {
  return {
    id: trip.id,
    name: trip.name,
    destination: trip.destination,
    is_abroad: trip.isAbroad,
    currency: trip.currency,
    exchange_rate: trip.exchangeRate,
    start_date: trip.startDate,
    end_date: trip.endDate,
    budget: trip.budget,
    created_at: trip.createdAt,
  }
}

function expenseToRow(tripId, expense) {
  return {
    id: expense.id,
    trip_id: tripId,
    date: expense.date,
    category: expense.category,
    title: expense.title,
    amount: expense.amount,
    memo: expense.memo ?? null,
  }
}

function tripUpdatesToRow(updates) {
  const row = {}
  if ('name' in updates) row.name = updates.name
  if ('destination' in updates) row.destination = updates.destination
  if ('isAbroad' in updates) row.is_abroad = updates.isAbroad
  if ('currency' in updates) row.currency = updates.currency
  if ('exchangeRate' in updates) row.exchange_rate = updates.exchangeRate
  if ('startDate' in updates) row.start_date = updates.startDate
  if ('endDate' in updates) row.end_date = updates.endDate
  if ('budget' in updates) row.budget = updates.budget
  return row
}

const useTripStore = create((set, get) => ({
  trips: [],
  initialized: false,

  init: async () => {
    const { data } = await supabase
      .from('trips')
      .select('*, expenses(*)')
      .order('created_at', { ascending: false })

    const trips = (data ?? []).map((row) =>
      rowToTrip(row, (row.expenses ?? []).map(rowToExpense))
    )
    set({ trips, initialized: true })
  },

  addTrip: async (trip) => {
    await supabase.from('trips').insert(tripToRow(trip))
    set((s) => ({ trips: [trip, ...s.trips] }))
  },

  updateTrip: async (id, updates) => {
    const { expenses: _, ...rest } = updates
    const row = tripUpdatesToRow(rest)
    if (Object.keys(row).length > 0) {
      await supabase.from('trips').update(row).eq('id', id)
    }
    set((s) => ({
      trips: s.trips.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }))
  },

  deleteTrip: async (id) => {
    await supabase.from('trips').delete().eq('id', id)
    set((s) => ({ trips: s.trips.filter((t) => t.id !== id) }))
  },

  addExpense: async (tripId, expense) => {
    await supabase.from('expenses').insert(expenseToRow(tripId, expense))
    set((s) => ({
      trips: s.trips.map((t) =>
        t.id === tripId ? { ...t, expenses: [...t.expenses, expense] } : t
      ),
    }))
  },

  updateExpense: async (tripId, expId, updates) => {
    const row = {}
    if ('date' in updates) row.date = updates.date
    if ('category' in updates) row.category = updates.category
    if ('title' in updates) row.title = updates.title
    if ('amount' in updates) row.amount = updates.amount
    if ('memo' in updates) row.memo = updates.memo ?? null
    if (Object.keys(row).length > 0) {
      await supabase.from('expenses').update(row).eq('id', expId)
    }
    set((s) => ({
      trips: s.trips.map((t) =>
        t.id === tripId
          ? { ...t, expenses: t.expenses.map((e) => (e.id === expId ? { ...e, ...updates } : e)) }
          : t
      ),
    }))
  },

  deleteExpense: async (tripId, expId) => {
    await supabase.from('expenses').delete().eq('id', expId)
    set((s) => ({
      trips: s.trips.map((t) =>
        t.id === tripId
          ? { ...t, expenses: t.expenses.filter((e) => e.id !== expId) }
          : t
      ),
    }))
  },

  getTrip: (id) => get().trips.find((t) => t.id === id),
}))

export default useTripStore
