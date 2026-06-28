import { useState } from 'react'
import UploadReceipt from './components/UploadReceipt'
import Dashboard from './components/Dashboard'
import FindReceipt from './components/FindReceipt'

export default function App() {
  const [page, setPage] = useState('dashboard')

  return (
    <div style={{ minHeight: '100vh', background: '#faf8ff' }}>
      <nav style={{
        background: 'white',
        borderBottom: '1px solid #ede9fe',
        padding: '16px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        boxShadow: '0 1px 20px rgba(139,92,246,0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
            borderRadius: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18
          }}>🧾</div>
          <span style={{ fontWeight: 700, fontSize: 18, color: '#1e1b4b' }}>Receipt Agent</span>
        </div>

        <div style={{
          display: 'flex', gap: 4,
          background: '#f5f3ff',
          borderRadius: 14,
          padding: 4
        }}>
          {[['dashboard', '📊', 'Dashboard'], ['upload', '📷', 'Scan'], ['find', '🔍', 'Find']].map(([key, icon, label]) => (
            <button
              key={key}
              onClick={() => setPage(key)}
              style={{
                padding: '8px 20px',
                borderRadius: 10,
                border: 'none',
                cursor: 'pointer',
                fontSize: 14,
                fontWeight: 500,
                transition: 'all 0.2s',
                background: page === key ? 'white' : 'transparent',
                color: page === key ? '#7c3aed' : '#9ca3af',
                boxShadow: page === key ? '0 1px 8px rgba(139,92,246,0.15)' : 'none',
              }}
            >
              {icon} {label}
            </button>
          ))}
        </div>
      </nav>

      <main style={{ maxWidth: 860, margin: '0 auto', padding: '40px 24px' }}>
        {page === 'dashboard' && <Dashboard />}
        {page === 'upload' && <UploadReceipt onDone={() => setPage('dashboard')} />}
        {page === 'find' && <FindReceipt />}
      </main>
    </div>
  )
}