import { useState } from 'react'
import UploadReceipt from './components/UploadReceipt'
import Dashboard from './components/Dashboard'
import FindReceipt from './components/FindReceipt'

export default function App() {
  const [page, setPage] = useState('dashboard')

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex gap-6 items-center">
        <h1 className="font-semibold text-gray-900 mr-4">Receipt Agent</h1>
        <button
          onClick={() => setPage('dashboard')}
          className={`text-sm ${page === 'dashboard' ? 'text-blue-600 font-medium' : 'text-gray-500'}`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setPage('upload')}
          className={`text-sm ${page === 'upload' ? 'text-blue-600 font-medium' : 'text-gray-500'}`}
        >
          Scan Receipt
        </button>
        <button
          onClick={() => setPage('find')}
          className={`text-sm ${page === 'find' ? 'text-blue-600 font-medium' : 'text-gray-500'}`}
        >
          Find Receipt
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {page === 'dashboard' && <Dashboard />}
        {page === 'upload' && <UploadReceipt onDone={() => setPage('dashboard')} />}
        {page === 'find' && <FindReceipt />}
      </main>
    </div>
  )
}