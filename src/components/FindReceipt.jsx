import { useState } from 'react'
import { getReceipts } from '../storage'
import { findReceiptByItem } from '../claude'

const CONFIDENCE_STYLES = {
  high: { background: '#d1fae5', color: '#065f46' },
  medium: { background: '#fef9c3', color: '#854d0e' },
  low: { background: '#fee2e2', color: '#991b1b' },
}

const CATEGORY_ICONS = {
  Groceries: '🛒', Clothing: '👕', Entertainment: '🎬',
  Dining: '🍽️', Electronics: '💻', Health: '💊',
  Transport: '🚗', Other: '📦',
}

export default function FindReceipt() {
  const [image, setImage] = useState(null)
  const [base64, setBase64] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setImage(reader.result)
      setBase64(reader.result.split(',')[1])
      setResult(null)
      setError(null)
    }
    reader.readAsDataURL(file)
  }

  async function handleSearch() {
    if (!base64) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const receipts = getReceipts()
      if (receipts.length === 0) {
        setError('No receipts saved yet. Scan some receipts first.')
        return
      }
      const match = await findReceiptByItem(base64, receipts)
      if (!match.receiptId) {
        setError('No matching receipt found.')
        return
      }
      const receipt = receipts.find(r => r.id === match.receiptId)
      setResult({ receipt, match })
    } catch {
      setError('Something went wrong. Try a clearer photo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: '#1e1b4b' }}>Find a receipt</h2>
        <p style={{ color: '#9ca3af', fontSize: 14, marginTop: 4 }}>Photo an item you want to return and we'll find where you bought it</p>
      </div>

      <label style={{ display: 'block', cursor: 'pointer', marginBottom: 16 }}>
        <input type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
        {image ? (
          <div style={{
            borderRadius: 20, overflow: 'hidden',
            border: '2px solid #ede9fe',
            background: '#faf8ff',
            position: 'relative'
          }}>
            <img src={image} alt="Item" style={{ width: '100%', maxHeight: 380, objectFit: 'contain', display: 'block' }} />
            <div style={{
              position: 'absolute', bottom: 12, right: 12,
              background: 'white', borderRadius: 10, padding: '6px 14px',
              fontSize: 12, fontWeight: 500, color: '#7c3aed',
              border: '1px solid #ede9fe',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}>Change photo</div>
          </div>
        ) : (
          <div style={{
            background: 'white', border: '2px dashed #c4b5fd',
            borderRadius: 20, padding: '80px 32px', textAlign: 'center', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#7c3aed'; e.currentTarget.style.background = '#faf8ff' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#c4b5fd'; e.currentTarget.style.background = 'white' }}
          >
            <div style={{
              width: 72, height: 72,
              background: 'linear-gradient(135deg, #ede9fe, #ddd6fe)',
              borderRadius: 20,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, margin: '0 auto 16px'
            }}>🔍</div>
            <p style={{ fontWeight: 600, fontSize: 16, color: '#1e1b4b' }}>Upload a photo of the item</p>
            <p style={{ color: '#9ca3af', fontSize: 13, marginTop: 6 }}>We'll match it to your saved receipts</p>
          </div>
        )}
      </label>

      {error && (
        <div style={{
          background: '#fee2e2', border: '1px solid #fecaca',
          color: '#991b1b', fontSize: 14, borderRadius: 12,
          padding: '12px 16px', marginBottom: 16
        }}>{error}</div>
      )}

      <button
        onClick={handleSearch}
        disabled={!base64 || loading}
        style={{
          width: '100%',
          background: !base64 || loading ? '#ddd6fe' : 'linear-gradient(135deg, #7c3aed, #a78bfa)',
          color: 'white', border: 'none', borderRadius: 16,
          padding: '16px', fontSize: 15, fontWeight: 600,
          cursor: !base64 || loading ? 'not-allowed' : 'pointer',
          boxShadow: !base64 || loading ? 'none' : '0 4px 20px rgba(124,58,237,0.3)',
          transition: 'all 0.2s', display: 'flex',
          alignItems: 'center', justifyContent: 'center', gap: 8,
          marginBottom: 24
        }}
      >
        {loading ? (
          <>
            <svg style={{ animation: 'spin 1s linear infinite', width: 18, height: 18 }} viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeOpacity="0.3" />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Searching receipts...
          </>
        ) : '🔍 Find Receipt'}
      </button>

      {result && (
        <div style={{
          background: 'white', borderRadius: 20,
          border: '1px solid #ede9fe',
          boxShadow: '0 2px 16px rgba(139,92,246,0.08)',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '20px 24px',
            borderBottom: '1px solid #f5f3ff',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 14,
                background: '#f5f3ff',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22
              }}>
                {CATEGORY_ICONS[result.receipt.category] || '📦'}
              </div>
              <div>
                <p style={{ fontWeight: 700, fontSize: 16, color: '#1e1b4b' }}>{result.receipt.store}</p>
                <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{result.receipt.date} · {result.receipt.category}</p>
              </div>
            </div>
            <span style={{
              fontSize: 12, fontWeight: 600, padding: '5px 12px', borderRadius: 999,
              ...(CONFIDENCE_STYLES[result.match.confidence] || CONFIDENCE_STYLES.low)
            }}>
              {result.match.confidence} match
            </span>
          </div>

          <div style={{ padding: '20px 24px' }}>
            <div style={{
              background: '#f5f3ff', border: '1px solid #ede9fe',
              borderRadius: 12, padding: '12px 16px', marginBottom: 16
            }}>
              <p style={{ fontSize: 11, fontWeight: 600, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: 0.5 }}>Matched item</p>
              <p style={{ fontSize: 14, color: '#1e1b4b', marginTop: 4, fontWeight: 500 }}>{result.match.matchedItem}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {result.receipt.items?.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span style={{ color: '#6b7280' }}>{item.name}</span>
                  <span style={{ color: '#1e1b4b', fontWeight: 500 }}>${item.price?.toFixed(2)}</span>
                </div>
              ))}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                fontSize: 15, fontWeight: 700, color: '#1e1b4b',
                paddingTop: 12, marginTop: 4,
                borderTop: '1px solid #f5f3ff'
              }}>
                <span>Total</span>
                <span>${result.receipt.total?.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}