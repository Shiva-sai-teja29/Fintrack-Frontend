import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function Transactions() {
  const navigate = useNavigate()

  /* ================== DATA ================== */
  const [transactions, setTransactions] = useState([])

  /* ================== PAGINATION ================== */
  const [pageNo, setPageNo] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)

  /* ================== SORT ================== */
  const [sortBy, setSortBy] = useState('date')
  const [sortDir, setSortDir] = useState('desc')

  /* ================== SEARCH ================== */
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  /* ================== FILTER ================== */
  const [typeFilter, setTypeFilter] = useState('ALL')

  /* ================== MONTH EXPORT ================== */
  const [exportMonth, setExportMonth] = useState('')

  /* ================== COLUMN VISIBILITY ================== */
  const [columns, setColumns] = useState({
    category: true,
    amount: true,
    date: true,
    type: true,
    receipt: true,
    actions: true
  })

  /* ================== TOAST ================== */
  const [toast, setToast] = useState({ message: '', type: 'success' })

  /* ================== MODALS ================== */
  const [previewUrl, setPreviewUrl] = useState(null)
  const [confirm, setConfirm] = useState(null)

  /* ================== API ================== */
  const loadTransactions = async () => {
    const res = await api.get('/transactions', {
      params: {
        pageNo,
        pageSize,
        sortBy,
        sortDir,
        search
      }
    })

    setTransactions(res.data.transactions)
    setTotalPages(res.data.totalPages)
  }

  /* ================== HELPERS ================== */
  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type }), 3000)
  }

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortBy(col)
      setSortDir('asc')
    }
  }

  /* ================== RECEIPTS ================== */
  const uploadReceipt = async (id, file) => {
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    await api.post(`/transactions/${id}/upload-receipt`, fd)
    showToast('Receipt uploaded')
    loadTransactions()
  }

  const replaceReceipt = async (id, file) => {
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    await api.post(`/transactions/${id}/replace-receipt`, fd)
    showToast('Receipt replaced')
    loadTransactions()
  }

  const previewReceipt = async (id) => {
    const res = await api.get(`/transactions/${id}/receipt/preview`, {
      responseType: 'blob'
    })
    setPreviewUrl(URL.createObjectURL(res.data))
  }

  const downloadReceipt = async (id) => {
    const res = await api.get(`/transactions/${id}/receipt`, {
      responseType: 'blob'
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(res.data)
    a.download = 'receipt'
    a.click()
  }

  const deleteReceipt = async (id) => {
    await api.delete(`/transactions/${id}/receipt`)
    showToast('Receipt deleted', 'info')
    loadTransactions()
  }

  /* ================== TRANSACTIONS ================== */
  const editTransaction = (txn) =>
    navigate('/edit', { state: { editingTransaction: txn } })

  const deleteTransaction = async (id) => {
    await api.delete(`/transactions/${id}`)
    showToast('Transaction deleted', 'info')
    loadTransactions()
  }

  /* ================== MONTH EXPORT ================== */
  const exportByMonth = async (format) => {
    if (!exportMonth) {
      showToast('Select month first', 'error')
      return
    }

    const res = await api.get(`/transactions/export/${format}`, {
      params: { month: exportMonth },
      responseType: 'blob'
    })

    const a = document.createElement('a')
    a.href = URL.createObjectURL(res.data)
    a.download = `transactions-${exportMonth}.${format === 'excel' ? 'xlsx' : 'csv'}`
    a.click()
  }

  /* ================== EFFECTS ================== */
  useEffect(() => {
    const t = setTimeout(() => {
      setPageNo(1)
      setSearch(searchInput)
    }, 500)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    loadTransactions()
  }, [pageNo, pageSize, sortBy, sortDir, search, typeFilter])

  /* ================== UI ================== */
  return (
    <div className="min-h-screen bg-slate-50 p-6">

      {/* TOAST */}
      {toast.message && (
        <div className="fixed top-6 right-6 bg-black text-white px-5 py-3 rounded-xl">
          {toast.message}
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewUrl && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white p-4 rounded-xl max-w-3xl w-full">
            <iframe src={previewUrl} className="w-full h-[70vh]" />
            <button onClick={() => setPreviewUrl(null)} className="mt-3 px-4 py-2 bg-black text-white rounded">
              Close
            </button>
          </div>
        </div>
      )}

      {/* CONFIRM MODAL */}
      {confirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl">
            <p className="mb-4">{confirm.message}</p>
            <div className="flex gap-4">
              <button onClick={confirm.onYes} className="bg-red-600 text-white px-4 py-2 rounded">Yes</button>
              <button onClick={() => setConfirm(null)} className="px-4 py-2">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black">Transactions</h1>
        <button onClick={() => navigate('/edit')} className="bg-indigo-600 text-white px-6 py-3 rounded-xl">
          + Add Transaction
        </button>
      </div>

      {/* CONTROLS */}
      <div className="flex flex-wrap gap-4 mb-6 items-center">
        <input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder="Search..."
          className="border px-4 py-2 rounded-lg w-64" />
{/* 
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="border px-4 py-2 rounded-lg">
          <option value="ALL">All</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select> */}

        <input type="month" value={exportMonth} onChange={e => setExportMonth(e.target.value)}
          className="border px-4 py-2 rounded-lg" />

        <button onClick={() => exportByMonth('csv')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg">
          Export CSV
        </button>
        <button onClick={() => exportByMonth('excel')} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          Export Excel
        </button>
      </div>

      {/* COLUMN TOGGLE */}
      <div className="flex gap-4 mb-4">
        {Object.keys(columns).map(col => (
          <label key={col} className="flex gap-2 items-center">
            <input
              type="checkbox"
              checked={columns[col]}
              onChange={() =>
                setColumns(prev => ({ ...prev, [col]: !prev[col] }))
              }
            />
            {col}
          </label>
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              {columns.category && <th onClick={() => handleSort('category')} className="p-4 cursor-pointer">Category</th>}
              {columns.amount && <th onClick={() => handleSort('amount')} className="p-4 cursor-pointer">Amount</th>}
              {columns.date && <th onClick={() => handleSort('date')} className="p-4 cursor-pointer">Date</th>}
              {columns.type && <th onClick={() => handleSort('type')} className="p-4 cursor-pointer">Type</th>}
              {columns.receipt && <th className="p-4">Receipt</th>}
              {columns.actions && <th className="p-4">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {transactions.map(t => (
              <tr key={t.id} className="border-t">
                {columns.category && <td className="p-4">{t.category}</td>}
                {columns.amount && <td className="p-4">₹{t.amount}</td>}
                {columns.date && <td className="p-4">{new Date(t.date).toLocaleDateString()}</td>}
                {columns.type && <td className="p-4">{t.type}</td>}

                {columns.receipt && (
                  <td className="p-4">
                    {!t.hasReceipt ? (
                      <label className="text-blue-600 cursor-pointer">
                        Upload
                        <input hidden type="file" onChange={e => uploadReceipt(t.id, e.target.files[0])} />
                      </label>
                    ) : (
                      <div className="flex gap-2">
                        <button onClick={() => previewReceipt(t.id)}>👁️</button>
                        <button onClick={() => downloadReceipt(t.id)}>⬇️</button>
                        <label className="cursor-pointer">
                          🔁
                          <input hidden type="file" onChange={e => replaceReceipt(t.id, e.target.files[0])} />
                        </label>
                        <button onClick={() =>
                          setConfirm({
                            message: 'Delete receipt?',
                            onYes: () => {
                              deleteReceipt(t.id)
                              setConfirm(null)
                            }
                          })
                        }>🗑️</button>
                      </div>
                    )}
                  </td>
                )}

                {columns.actions && (
                  <td className="p-4 flex gap-2">
                    <button onClick={() => editTransaction(t)}>✏️</button>
                    <button onClick={() =>
                      setConfirm({
                        message: 'Delete transaction?',
                        onYes: () => {
                          deleteTransaction(t.id)
                          setConfirm(null)
                        }
                      })
                    }>🗑️</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-center gap-6 mt-6">
        <button disabled={pageNo === 1} onClick={() => setPageNo(p => p - 1)}>Prev</button>
        <strong>Page {pageNo} of {totalPages}</strong>
        <button disabled={pageNo === totalPages} onClick={() => setPageNo(p => p + 1)}>Next</button>
      
      {/* PAGE SIZE */}
        <select
          value={pageSize}
          onChange={e => setPageSize(Number(e.target.value))}
          className="border px-4 py-2 rounded-lg"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>
    </div></div>
  )
}
