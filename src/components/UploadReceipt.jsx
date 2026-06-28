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
      const result = reader.result
      setImage(result)
      setBase64(result.split(',')[1])
    }
    reader.readAsDataURL(file)
  }

  async function handleSubmit() {
    if (!base64) return
    setLoading(true)
    setError(null)

    try {
      const result = await analyzeReceipt(base64)
      saveReceipt({
        id: uuidv4(),
        ...result,
        imageBase64: base64,
        uploadedAt: new Date().toISOString(),
      })
      onDone()
    } catch (err) {
      setError('Could not read receipt. Try a clearer photo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-lg font-medium text-gray-900 mb-6">Scan a receipt</h2>

      <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center mb-6">
        {image ? (
          <img src={image} alt="Receipt preview" className="max-h-64 mx-auto rounded-lg" />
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
        onClick={handleSubmit}
        disabled={!base64 || loading}
        className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-40"
      >
        {loading ? 'Analyzing...' : 'Analyze Receipt'}
      </button>
    </div>
  )
}