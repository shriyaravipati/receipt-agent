import { useState } from 'react'
import { analyzeReceipt } from '../claude'
import { saveReceipt } from '../storage'
import { v4 as uuidv4 } from 'uuid'

export default function UploadReceipt({ onDone }) {
  const [image, setImage] = useState(null)
  const [base64, setBase64] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setImage(reader.result)
      setBase64(reader.result.split(',')[1])
    }
    reader.readAsDataURL(file)
  }

  async function handleSubmit() {
    if (!base64) return
    setLoading(true)
    setError(null)
    try {
      const result = await analyzeReceipt(base64)
      saveReceipt({ id: uuidv4(), ...result, imageBase64: base64, uploadedAt: new Date().toISOString() })
      onDone()
    } catch {
      setError('Could not read receipt. Try a clearer photo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: '#1e1b4b' }}>Scan a receipt</h2>
        <p style={{ color: '#9ca3af', fontSize: 14, marginTop: 4 }}>Upload a photo and Claude will extract the details</p>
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
            <img src={image} alt="Receipt" style={{ width: '100%', maxHeight: 380, objectFit: 'contain', display: 'block' }} />
            <div style={{
              position: 'absolute', bottom: 12, right: 12,
              background: 'white', borderRadius: 10, padding: '6px 14px',
              fontSize: 12, fontWeight: 500, color: '#7c3aed',
              border: '1px solid #ede9fe',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
            }}>
              Change photo
            </div>
          </div>
        ) : (
          <div style={{
            background: 'white',
            border: '2px dashed #c4b5fd',
            borderRadius: 20,
            padding: '80px 32px',
            textAlign: 'center',
            transition: 'all 0.2s',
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
            }}>📷</div>
            <p style={{ fontWeight: 600, fontSize: 16, color: '#1e1b4b' }}>Upload a receipt photo</p>
            <p style={{ color: '#9ca3af', fontSize: 13, marginTop: 6 }}>Click to browse or drag and drop</p>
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
        onClick={handleSubmit}
        disabled={!base64 || loading}
        style={{
          width: '100%',
          background: !base64 || loading ? '#ddd6fe' : 'linear-gradient(135deg, #7c3aed, #a78bfa)',
          color: 'white',
          border: 'none',
          borderRadius: 16,
          padding: '16px',
          fontSize: 15,
          fontWeight: 600,
          cursor: !base64 || loading ? 'not-allowed' : 'pointer',
          boxShadow: !base64 || loading ? 'none' : '0 4px 20px rgba(124,58,237,0.3)',
          transition: 'all 0.2s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8
        }}
      >
        {loading ? (
          <>
            <svg style={{ animation: 'spin 1s linear infinite', width: 18, height: 18 }} viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeOpacity="0.3" />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Analyzing receipt...
          </>
        ) : '✨ Analyze Receipt'}
      </button>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}