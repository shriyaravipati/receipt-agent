import { useState } from 'react'
import { getReceipts, deleteReceipt } from '../storage'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#8b5cf6', '#f472b6', '#34d399', '#fb923c', '#60a5fa', '#a3e635', '#f87171', '#2dd4bf']

const CATEGORY_STYLES = {
  Groceries: { background: '#d1fae5', color: '#065f46' },
  Clothing: { background: '#dbeafe', color: '#1e40af' },
  Entertainment: { background: '#ede9fe', color: '#5b21b6' },
  Dining: { background: '#ffedd5', color: '#9a3412' },
  Electronics: { background: '#f1f5f9', color: '#334155' },
  Health: { background: '#fee2e2', color: '#991b1b' },
  Transport: { background: '#fef9c3', color: '#854d0e' },
  Other: { background: '#f3f4f6', color: '#374151' },
}

const CATEGORY_ICONS = {
  Groceries: '🛒', Clothing: '👕', Entertainment: '🎬',
  Dining: '🍽️', Electronics: '💻', Health: '💊',
  Transport: '🚗', Other: '📦',
}

const card = {
  background: 'white',
  borderRadius: 20,
  border: '1px solid #ede9fe',
  padding: '24px',
  boxShadow: '0 2px 16px rgba(139,92,246,0.06)'
}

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
    name, value: parseFloat(value.toFixed(2))
  }))

  const totalSpent = filtered.reduce((sum, r) => sum + r.total, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 700, color: '#1e1b4b' }}>Overview</h2>
          <p style={{ color: '#9ca3af', fontSize: 14, marginTop: 4 }}>Track and manage your spending</p>
        </div>
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={{
            fontSize: 14, border: '1px solid #ede9fe', borderRadius: 12,
            padding: '8px 16px', background: 'white', color: '#4c1d95',
            cursor: 'pointer', outline: 'none'
          }}
        >
          <option value="all">All time</option>
          {months.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {receipts.length === 0 ? (
        <div style={{ ...card, textAlign: 'center', padding: '80px 24px' }}>
          <div style={{
            width: 80, height: 80, background: '#f5f3ff', borderRadius: 24,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, margin: '0 auto 20px', border: '1px solid #ede9fe'
          }}>🧾</div>
          <p style={{ fontWeight: 600, fontSize: 18, color: '#1e1b4b' }}>No receipts yet</p>
          <p style={{ color: '#9ca3af', fontSize: 14, marginTop: 6 }}>Scan your first receipt to get started</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <div style={{
              background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
              borderRadius: 20, padding: 24,
              boxShadow: '0 4px 24px rgba(124,58,237,0.25)'
            }}>
              <p style={{ color: '#ddd6fe', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Total spent</p>
              <p style={{ color: 'white', fontSize: 36, fontWeight: 700, marginTop: 8 }}>${totalSpent.toFixed(2)}</p>
            </div>
            <div style={{ ...card }}>
              <p style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Receipts</p>
              <p style={{ color: '#1e1b4b', fontSize: 36, fontWeight: 700, marginTop: 8 }}>{filtered.length}</p>
            </div>
            <div style={{ ...card }}>
              <p style={{ color: '#9ca3af', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1 }}>Categories</p>
              <p style={{ color: '#1e1b4b', fontSize: 36, fontWeight: 700, marginTop: 8 }}>{pieData.length}</p>
            </div>
          </div>

          {pieData.length > 0 && (
            <div style={card}>
              <p style={{ fontWeight: 600, color: '#1e1b4b', marginBottom: 20 }}>Spending by category</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
                <ResponsiveContainer width={200} height={200}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} strokeWidth={0}>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'white', border: '1px solid #ede9fe', borderRadius: 12 }}
                      formatter={(v) => [`$${v}`, '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {pieData.map((d, i) => (
                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ width: 12, height: 12, borderRadius: '50%', background: COLORS[i % COLORS.length], display: 'inline-block' }} />
                        <span style={{ fontSize: 14, color: '#4b5563' }}>{CATEGORY_ICONS[d.name]} {d.name}</span>
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#1e1b4b' }}>${d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #f5f3ff' }}>
              <p style={{ fontWeight: 600, color: '#1e1b4b' }}>Recent receipts</p>
            </div>
            {filtered.map((r, idx) => (
              <div key={r.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 24px',
                borderBottom: idx < filtered.length - 1 ? '1px solid #faf8ff' : 'none',
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = '#faf8ff'}
                onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 14,
                    background: CATEGORY_STYLES[r.category]?.background || '#f3f4f6',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
                  }}>
                    {CATEGORY_ICONS[r.category] || '📦'}
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 14, color: '#1e1b4b' }}>{r.store}</p>
                    <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{r.date}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{
                    fontSize: 12, fontWeight: 500, padding: '4px 12px', borderRadius: 999,
                    ...(CATEGORY_STYLES[r.category] || { background: '#f3f4f6', color: '#374151' })
                  }}>
                    {r.category}
                  </span>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#1e1b4b', minWidth: 60, textAlign: 'right' }}>${r.total?.toFixed(2)}</p>
                  <button
                    onClick={() => handleDelete(r.id)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#d1d5db', fontSize: 16, width: 32, height: 32,
                      borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.15s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = '#fee2e2' }}
                    onMouseLeave={e => { e.currentTarget.style.color = '#d1d5db'; e.currentTarget.style.background = 'none' }}
                  >✕</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}