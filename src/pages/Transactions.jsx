import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function Transactions() {
  const navigate = useNavigate()

  const [transactions, setTransactions] = useState([])
  const [pageNo, setPageNo] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(0)
  const [sortBy, setSortBy] = useState('date')
  const [sortDir, setSortDir] = useState('desc')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [startMonth, setStartMonth] = useState('')
  const [endMonth, setEndMonth] = useState('')
  const [columns, setColumns] = useState({
    category: true, amount: true, date: true, type: true, receipt: true, actions: true, payment:true
  })
  const [toast, setToast] = useState({ message: '', type: 'success' })
  const [previewUrl, setPreviewUrl] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const loadTransactions = async () => {
    const res = await api.get('/transactions', {
      params: { pageNo, pageSize, sortBy, sortDir, search }
    })
    setTransactions(res.data.transactions)
    setTotalPages(res.data.totalPages)
  }

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type }), 3000)
  }

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortBy(col); setSortDir('asc') }
  }

  const uploadReceipt = async (id, file) => {
    if (!file) return
    const fd = new FormData(); fd.append('file', file)
    await api.post(`/transactions/${id}/upload-receipt`, fd)
    showToast('Receipt uploaded'); loadTransactions()
  }

  const replaceReceipt = async (id, file) => {
    if (!file) return
    const fd = new FormData(); fd.append('file', file)
    await api.post(`/transactions/${id}/replace-receipt`, fd)
    showToast('Receipt replaced'); loadTransactions()
  }

  const previewReceipt = async (id) => {
    const res = await api.get(`/transactions/${id}/receipt/preview`, { responseType: 'blob' })
    setPreviewUrl(URL.createObjectURL(res.data))
  }

  const downloadReceipt = async (id) => {
    const res = await api.get(`/transactions/${id}/receipt`, { responseType: 'blob' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(res.data); a.download = 'receipt'; a.click()
  }

  const deleteReceipt = async (id) => {
    await api.delete(`/transactions/${id}/receipt`)
    showToast('Receipt deleted', 'info'); loadTransactions()
  }

  const editTransaction = (txn) => navigate('/edit', { state: { editingTransaction: txn } })

  const deleteTransaction = async (id) => {
    await api.delete(`/transactions/${id}`)
    showToast('Transaction deleted', 'info'); loadTransactions()
  }

 const exportByMonthRange = async (format) => {
  if (startMonth > endMonth) {
    showToast('Start month cannot be after end month', 'error')
    return
  }

  const res = await api.get(`/transactions/export/${format}`, {
    params: { startMonth, endMonth },
    responseType: 'blob'
  })

  const url = window.URL.createObjectURL(new Blob([res.data]))
  const a = document.createElement('a')
  a.href = url
  a.download = `transactions-${startMonth}-${endMonth}.${format === 'excel' ? 'xlsx' : 'csv'}`
  document.body.appendChild(a)
  a.click()
  a.remove()

  window.URL.revokeObjectURL(url)

  // Reset UI fields
  setStartMonth('')
  setEndMonth('')
}

  

  useEffect(() => {
    const t = setTimeout(() => { setPageNo(1); setSearch(searchInput) }, 500)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => { loadTransactions() }, [pageNo, pageSize, sortBy, sortDir, search, typeFilter])

  const thClass = "p-4 cursor-pointer text-left font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
  const tdClass = "p-4 text-gray-800 dark:text-gray-200"

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-6 transition-colors duration-300">

      {/* TOAST */}
      {toast.message && (
        <div className="fixed top-6 right-6 bg-black dark:bg-white dark:text-black text-white px-5 py-3 rounded-xl z-50 shadow-lg">
          {toast.message}
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewUrl && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-xl max-w-3xl w-full">
            <iframe src={previewUrl} className="w-full h-[70vh]" />
            <button onClick={() => setPreviewUrl(null)} className="mt-3 px-4 py-2 bg-black dark:bg-white dark:text-black text-white rounded">
              Close
            </button>
          </div>
        </div>
      )}

      {/* CONFIRM MODAL */}
      {confirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border dark:border-slate-700">
            <p className="mb-4 text-gray-800 dark:text-white">{confirm.message}</p>
            <div className="flex gap-4">
              <button onClick={confirm.onYes} className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">Yes</button>
              <button onClick={() => setConfirm(null)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-black text-gray-900 dark:text-white">Transactions</h1>
        <button onClick={() => navigate('/edit')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl transition-colors">
          + Add Transaction
        </button>
      </div>

      {/* CONTROLS */}
      <div className="flex flex-wrap gap-4 mb-6 items-center bg-gray-100 dark:bg-slate-700">
        <label
        className="flex gap-2 items-center text-gray-700 dark:text-gray-300 cursor-pointer">Start Month:</label>
        <input
          type="month"
          value={startMonth}
          onChange={e => setStartMonth(e.target.value)}

          className="border dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
        />
        <label
        className="flex gap-2 items-center text-gray-700 dark:text-gray-300 cursor-pointer">End Month:</label>
        <input
          type="month"
          value={endMonth}
          onChange={e => setEndMonth(e.target.value)}
          min={startMonth}
          className="border dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
        />

        <button disabled={!startMonth || !endMonth} onClick={() => exportByMonthRange('csv')} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition-colors">
          Export CSV
        </button>
        <button disabled={!startMonth || !endMonth} onClick={() => exportByMonthRange('excel')} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors">
          Export Excel
        </button>
      </div>
      <div className="flex flex-wrap gap-4 mb-6 items-center">
        <input
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
          placeholder="Search..."
          className="border dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 px-4 py-2 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
        />


      </div>

      {/* COLUMN TOGGLE */}
      <div className="flex gap-4 mb-4 flex-wrap">
        {Object.keys(columns).map(col => (
          <label key={col} className="flex gap-2 items-center text-gray-700 dark:text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={columns[col]}
              onChange={() => setColumns(prev => ({ ...prev, [col]: !prev[col] }))}
              className="accent-indigo-600"
            />
            {col}
          </label>
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow overflow-x-auto border dark:border-slate-700">
        <table className="w-full">
          <thead className="bg-gray-100 dark:bg-slate-700">
            <tr>
              {columns.category && <th onClick={() => handleSort('category')} className={thClass}>Category</th>}
              {columns.amount && <th onClick={() => handleSort('amount')} className={thClass}>Amount</th>}
              {columns.date && <th onClick={() => handleSort('date')} className={thClass}>Date</th>}
              {columns.type && <th onClick={() => handleSort('type')} className={thClass}>Type</th>}
              {columns.receipt && <th className={thClass}>Receipt</th>}
              {columns.payment && <th className={thClass}>Payment</th>}
              {columns.actions && <th className={thClass}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {transactions.map(t => (
              <tr key={t.id} className="border-t dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                {columns.category && <td className={tdClass}>{t.category}</td>}
                {columns.amount && <td className={tdClass}>₹{t.amount}</td>}
                {columns.date && <td className={tdClass}>{new Date(t.date).toLocaleDateString()}</td>}
                {columns.type && (
                  <td className={tdClass}>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      t.type === 'INCOME'
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400'
                        : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'
                    }`}>
                      {t.type}
                    </span>
                  </td>
                )}

                {columns.receipt && (
                  <td className={tdClass}>
                    {!t.hasReceipt ? (
                      <label className="text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">
                        Upload
                        <input hidden type="file" onChange={e => uploadReceipt(t.id, e.target.files[0])} />
                      </label>
                    ) : (
                      <div className="flex gap-2">
                        <button onClick={() => previewReceipt(t.id)} title="Preview">👁️</button>
                        <button onClick={() => downloadReceipt(t.id)} title="Download">⬇️</button>
                        <label className="cursor-pointer" title="Replace">
                          🔁
                          <input hidden type="file" onChange={e => replaceReceipt(t.id, e.target.files[0])} />
                        </label>
                        <button onClick={() => setConfirm({ message: 'Delete receipt?', onYes: () => { deleteReceipt(t.id); setConfirm(null) } })} title="Delete">🗑️</button>
                      </div>
                    )}
                  </td>
                )}
                {columns.payment && <td className={tdClass}>{t.paymentType}</td>}
                {columns.actions && (
                  <td className={tdClass}>
                    <div className="flex gap-2">
                      <button onClick={() => editTransaction(t)} title="Edit">✏️</button>
                      <button onClick={() => setConfirm({ message: 'Delete transaction?', onYes: () => { deleteTransaction(t.id); setConfirm(null) } })} title="Delete">🗑️</button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-center gap-6 mt-6 items-center">
        <button
          disabled={pageNo === 1}
          onClick={() => setPageNo(p => p - 1)}
          className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border dark:border-slate-600 text-gray-700 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
        >
          Prev
        </button>
        <strong className="text-gray-700 dark:text-gray-300">Page {pageNo} of {totalPages}</strong>
        <button
          disabled={pageNo === totalPages}
          onClick={() => setPageNo(p => p + 1)}
          className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border dark:border-slate-600 text-gray-700 dark:text-gray-300 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
        >
          Next
        </button>

        <select
          value={pageSize}
          onChange={e => setPageSize(Number(e.target.value))}
          className="border dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white px-4 py-2 rounded-lg focus:outline-none transition-colors"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>
      </div>
    </div>
  )
}
