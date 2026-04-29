# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server (Vite, hot-reload)
npm run build     # production build → dist/
npm run preview   # serve production build locally
npm run lint      # ESLint check
```

No test framework is configured. There are no test files.

Tailwind v3 is installed as `tailwindcss@3` — do not upgrade to v4, the config format is incompatible.

## Architecture

### Data flow
All data lives in the browser. There is no backend.

- **State**: Zustand store (`src/store/tripStore.js`) — persisted to `localStorage` under key `tripcost-storage` via `zustand/middleware/persist`.
- **Exchange rate**: Fetched once from `https://open.er-api.com/v6/latest/{currency}` when `TripDetail` mounts (or `TripForm` saves). Stored as `trip.exchangeRate`. On fetch failure, the previously stored rate is kept.
- **Sharing**: `src/utils/share.js` encodes the full trip object as `btoa(encodeURIComponent(JSON.stringify(trip)))` into the URL query string. `/share?data=...` is read-only with no localStorage interaction.

### Data model
```
Trip {
  id, name, destination, isAbroad, currency, exchangeRate,
  startDate, endDate, budget (KRW),
  expenses: Expense[], createdAt
}
Expense { id, date, category, title, amount (foreign currency), memo? }
```

**KRW is never stored per expense.** Always compute on the fly: `Math.round(expense.amount * trip.exchangeRate)`. The helper `toKRW(amount, trip)` in `src/utils/currency.js` does this.

### Routing (React Router v6)
| Path | Component | Purpose |
|---|---|---|
| `/` | `Home` | Trip list |
| `/trips/:id` | `TripDetail` | Summary + expense list + chart |
| `/trips/:id/add` | `ExpenseForm` | Add expense (continuous-input mode) |
| `/trips/:id/edit/:expenseId` | `ExpenseForm` | Edit expense (single-submit mode) |
| `/trips/:id/expenses` | `ExpenseManager` | Full CRUD with search + filter |
| `/share?data=...` | `ShareView` | Read-only shared trip view |

`ExpenseForm` doubles as add and edit: when `expenseId` param is present it's edit mode.

### Design system (Design A — Classic Minimal Blue)
- Primary colour: `bg-blue-500` (`#3B82F6`). **Not** `blue-600`.
- FAB and selected-category shadow: `shadow-[0_4px_16px_rgba(59,130,246,0.45)]`
- Card border: `border-gray-200`. Card radius: `rounded-[14px]` for standard cards, `rounded-2xl` for trip/expense cards.
- Font: Pretendard loaded via CDN in `src/index.css`.
- Category config (icons, badge colours) lives in `src/utils/categories.js` as `CATEGORY_CONFIG`. Always reference this single source — do not hardcode category colours elsewhere.

### Expense input UX conventions
- **Smart defaults**: date = today (clamped to trip range); category = `localStorage` key `tripcost-last-category`.
- **Continuous-input mode** (add only): after `추가하기`, reset `amountStr` and `title`, keep `date` and `category`. Show `"N건 추가됨"` toast for 2 s.
- The numpad in `ExpenseForm` is a custom component — the system keyboard is intentionally suppressed for the amount field.
- `lastCategory` is persisted to `localStorage` directly (not via Zustand) so it survives across trips.

### Key utilities
- `src/utils/currency.js` — `CURRENCIES` list, `formatKRW`, `formatForeign`, `toKRW`, `fetchExchangeRate`, `getCurrencySymbol`
- `src/utils/categories.js` — `CATEGORY_CONFIG` keyed by `transport | accommodation | food | activity | etc`
- `src/utils/share.js` — `encodeTrip` / `decodeTrip`
