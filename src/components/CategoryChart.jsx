import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { CATEGORY_CONFIG } from '../utils/categories'
import { formatKRW, toKRW } from '../utils/currency'

export default function CategoryChart({ expenses, trip }) {
  const grouped = expenses.reduce((acc, e) => {
    const krw = toKRW(e.amount, trip)
    acc[e.category] = (acc[e.category] ?? 0) + krw
    return acc
  }, {})

  const data = Object.entries(grouped)
    .map(([key, value]) => ({
      name: CATEGORY_CONFIG[key]?.label ?? key,
      value,
      color: CATEGORY_CONFIG[key]?.color ?? '#6B7280',
    }))
    .sort((a, b) => b.value - a.value)

  return (
    <div className="bg-white rounded-[14px] shadow-sm border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-2">카테고리별 지출</h3>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={78}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(v) => formatKRW(v)} />
          <Legend
            formatter={(value) => (
              <span className="text-xs text-gray-600">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
