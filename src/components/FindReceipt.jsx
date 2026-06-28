import { useState } from 'react'
import { getReceipts } from '../storage'
import { findReceiptByItem } from '../claude'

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
      const res = reader.result
      setImage(res)
      setBase64(res.split(',')[1])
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
    } catch (err) {
      setError('Something went wrong. Try a clearer photo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-lg font-medium text-gray-900 mb-2">Find a receipt</h2>
      <p className="text-sm text-gray-400 mb-6">Take a photo of an item you want to return and we'll find the receipt.</p>

      <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-6">
        {image ? (
          <img src={image} alt="Item preview" className="max-h-64 mx-auto rounded-lg" />
        ) : (
          <p className="text-gray-400 text-sm">No image selected</p>
        )}
      </div>

      <input
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="block w-full text-sm text-gray-500 mb-4"
      />

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <button
        onClick={handleSearch}
        disabled={!base64 || loading}
        className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-40 mb-6"
      >
        {loading ? 'Searching...' : 'Find Receipt'}
      </button>

      {result && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 mb-3">Match confidence: {result.match.confidence}</p>
          <p className="text-sm font-medium text-gray-900 mb-1">{result.receipt.store}</p>
          <p className="text-xs text-gray-400 mb-1">{result.receipt.date} · {result.receipt.category}</p>
          <p className="text-xs text-gray-400 mb-3">Matched item: {result.match.matchedItem}</p>
          <div className="border-t border-gray-100 pt-3">
            {result.receipt.items?.map((item, i) => (
              <div key={i} className="flex justify-between text-xs text-gray-600 py-0.5">
                <span>{item.name}</span>
                <span>${item.price?.toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm font-medium text-gray-900 mt-2 pt-2 border-t border-gray-100">
              <span>Total</span>
              <span>${result.receipt.total?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}