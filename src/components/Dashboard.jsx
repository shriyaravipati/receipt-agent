import { useState } from 'react'
import { getReceipts, deleteReceipt } from '../storage'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

export default function Dashboard() {
  const [receipts, setReceipts] = useState(getReceipts())
  const [filter, setFilter] = useState('all')

  function handleDelete(id) {
    deleteReceipt(id)
    setReceipts(getReceipts())
  }

  const months = [...new Set(receipts.map(r => r.date?.slice(0, 7)))].sort().reverse()

  const filtered = filter === 'all' ? receipts : receipts.filter(r => r.date?.slice(0, 7) === filter)

  const categoryTotals = filtered.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + r.total
    return acc
  }, {})

  const pieData = Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2))
  }))

  const totalSpent = filtered.reduce((sum, r) => sum + r.total, 0)

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-medium text-gray-900">Dashboard</h2>
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1.5"
        >
          <option value="all">All time</option>
          {months.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {receipts.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-16">No receipts yet. Scan one to get started.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-gray-500 mb-1">Total spent</p>
              <p className="text-2xl font-medium text-gray-900">${totalSpent.toFixed(2)}</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs text-gray-500 mb-1">Receipts</p>
              <p className="text-2xl font-medium text-gray-900">{filtered.length}</p>
            </div>
          </div>

          {pieData.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-8">
              <p className="text-sm font-medium text-gray-700 mb-4">Spending by category</p>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `$${v}`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs text-gray-600">
                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: COLORS[i % COLORS.length] }} />
                    {d.name} — ${d.value}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {filtered.map(r => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{r.store}</p>
                  <p className="text-xs text-gray-400">{r.date} · {r.category}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-sm font-medium text-gray-900">${r.total?.toFixed(2)}</p>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="text-xs text-red-400 hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}