import { useEffect, useState } from 'react'
import api from '../services/api'
import { useLocation, useNavigate } from 'react-router-dom'

export default function BudgetPage() {
  const navigate = useNavigate()
  const location = useLocation()

  /* -------------------- STATE -------------------- */
  const [month, setMonth] = useState('')
  const [monthlyLimit, setMonthlyLimit] = useState('')
  const [allLimits, setAllLimits] = useState([])

  const [form, setForm] = useState({
    id: null,
    category: '',
    amount: '',
    date: '',
    type: 'EXPENSE',
    description: ''
  })

  const [toast, setToast] = useState({ message: '', type: 'success' })

  /* -------------------- TOAST -------------------- */
  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type }), 3000)
  }

  /* -------------------- LOADERS -------------------- */
  useEffect(() => {
    loadAllLimits()
  }, [])

  useEffect(() => {
    const editingTransaction = location.state?.editingTransaction
    if (editingTransaction) {
      setForm(editingTransaction)
      showToast('Editing transaction', 'info')
    }
  }, [location.state])

  const loadAllLimits = async () => {
    try {
      const res = await api.get('/analytics/monthlyLimit')
      setAllLimits(res.data)
    } catch {}
  }

  const loadMonthlyLimit = async (m) => {
    try {
      const res = await api.get(`/analytics/monthlyLimit/${m}`)
      setMonthlyLimit(res.data.monthlyLimit)
    } catch {
      setMonthlyLimit('')
    }
  }

  /* -------------------- TRANSACTION -------------------- */
  const submitTransaction = async (e) => {
    e.preventDefault()
    const payload = { ...form, amount: Number(form.amount) }

    try {
      form.id
        ? await api.put('/transactions', payload)
        : await api.post('/transactions', payload)

      showToast(form.id ? 'Transaction updated' : 'Transaction added')
      resetForm()
    } catch {}
  }

  const resetForm = () => {
    setForm({
      id: null,
      category: '',
      amount: '',
      date: '',
      type: 'EXPENSE',
      description: ''
    })
  }

  /* -------------------- BUDGET -------------------- */
  const setLimit = async () => {
    await api.post('/analytics/monthlyLimit', { month, monthlyLimit })
    showToast('Budget set')
    clearBudget()
    loadAllLimits()
  }

  const updateLimit = async () => {
    await api.put('/analytics/monthlyLimit', { month, monthlyLimit })
    showToast('Budget updated')
    clearBudget()
    loadAllLimits()
  }

  const clearBudget = () => {
    setMonth('')
    setMonthlyLimit('')
  }

  const budgetExists = allLimits.some(l => l.month === month)

  /* ====================== UI ====================== */
  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">
      {/* Toast */}
      {toast.message && (
        <div className="fixed top-6 right-6 z-50 bg-black text-white px-6 py-3 rounded-xl shadow-xl">
          {toast.message}
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-10">

        {/* ---------- HEADER ---------- */}
        <div className="bg-white rounded-2xl p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900">
              Budget & Transactions
            </h1>
            <p className="text-gray-600 mt-1">
              Manage spending and monthly limits in one place
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => navigate('/transactions')}
              className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700"
            >
              View Transactions
            </button>
            <button
              onClick={() => navigate('/MonthlyBudgets')}
              className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
            >
              View Budgets
            </button>
          </div>
        </div>

        {/* ---------- MAIN GRID ---------- */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* ---------- TRANSACTION CARD ---------- */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">
              {form.id ? 'Edit Transaction' : 'Add Transaction'}
            </h2>

            <form onSubmit={submitTransaction} className="space-y-5">
              <input
  placeholder="Category (e.g. Groceries, Rent, Salary)"
  value={form.category}
  onChange={e => setForm({ ...form, category: e.target.value })}
  className="w-full px-4 py-4 text-lg rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
  required
/>


              <input
                type="number"
                placeholder="Amount"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
                className="input"
                required
              />

              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                className="input"
                required
              />

              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
                className="input"
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>

              <textarea
  placeholder="Description (optional – add notes, payment method, reference, etc.)"
  value={form.description}
  onChange={e => setForm({ ...form, description: e.target.value })}
  rows={4}
  className="w-full px-4 py-4 text-lg rounded-xl border border-gray-300 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
/>


              <div className="flex gap-3">
                <button className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold">
                  {form.id ? 'Update' : 'Add'}
                </button>
                {form.id && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 rounded-xl bg-gray-200 font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* ---------- BUDGET CARD ---------- */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">
              Monthly Budget
            </h2>

            <div className="space-y-5">
              <input
                type="month"
                value={month}
                onChange={e => {
                  setMonth(e.target.value)
                  loadMonthlyLimit(e.target.value)
                }}
                className="input"
              />

              <input
                type="number"
                placeholder="Monthly limit"
                value={monthlyLimit}
                onChange={e => setMonthlyLimit(e.target.value)}
                className="input"
                disabled={!month}
              />

              {month && (
                <button
                  onClick={budgetExists ? updateLimit : setLimit}
                  className="w-full py-3 rounded-xl text-white font-semibold bg-emerald-600 hover:bg-emerald-700"
                >
                  {budgetExists ? 'Update Budget' : 'Set Budget'}
                </button>
              )}
            </div>

            {/* Existing budgets */}
            <div className="mt-8">
              <h3 className="font-semibold text-gray-700 mb-4">
                Existing Budgets
              </h3>

              <div className="grid grid-cols-2 gap-4">
                {allLimits.map(b => (
                  <div
                    key={b.month}
                    onClick={() => {
                      setMonth(b.month)
                      setMonthlyLimit(b.monthlyLimit)
                    }}
                    className="cursor-pointer p-4 rounded-xl bg-slate-100 hover:bg-slate-200"
                  >
                    <div className="text-sm text-gray-600">
                      {new Date(b.month + '-01').toLocaleString('default', {
                        month: 'short',
                        year: 'numeric'
                      })}
                    </div>
                    <div className="font-bold text-lg">
                      ₹{b.monthlyLimit.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

/* ---------- INPUT STYLE ---------- */
const inputClass =
  'w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500'

const style = document.createElement('style')
style.innerHTML = `.input{${inputClass.replace(/ /g, ';')}}`
document.head.appendChild(style)
