import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Loader from '../components/Loader'

export default function Profile() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // 🔹 Analytics state
  const [month, setMonth] = useState('2025-12')
  const [summary, setSummary] = useState(null)
  const [categorySplit, setCategorySplit] = useState([])

  useEffect(() => {
    api.get('/user')
      .then(res => setUser(res.data))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadAnalytics()
  }, [month])

  const loadAnalytics = async () => {
    try {
      const [summaryRes, categoryRes] = await Promise.all([
        api.get('/analytics/summary', { params: { month } }),
        api.get('/analytics/category-split', { params: { month } })
      ])

      setSummary(summaryRes.data)
      setCategorySplit(categoryRes.data)
    } catch (err) {
      console.error('Analytics load failed', err)
    }
  }

  if (loading) return <Loader text="Loading profile..." />
  if (!user) return null

  const {
    username,
    email,
    createdAt,
    transactionCount = 0,
    budgets = []
  } = user

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* ---------------- HEADER ---------------- */}
        <div className="bg-white rounded-2xl shadow p-8 flex flex-col md:flex-row gap-6 items-center">
          <div className="w-24 h-24 rounded-2xl bg-indigo-600 flex items-center justify-center text-white text-3xl font-bold">
            {username[0].toUpperCase()}
          </div>

          <div className="flex-1">
            <h1 className="text-3xl font-bold text-slate-900">{username}</h1>
            <p className="text-slate-600">{email}</p>
            <p className="text-sm text-slate-500 mt-1">
              Joined on {new Date(createdAt).toLocaleDateString()}
            </p>
          </div>

          <Link
            to="/settings"
            className="px-6 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800"
          >
            Account Settings
          </Link>
        </div>

        {/* ---------------- STATS ---------------- */}
        <div className="grid md:grid-cols-3 gap-6">
          <StatCard title="Transactions" value={transactionCount} />
          {/* <StatCard title="Budgets Set" value={`${budgets.length}/12`} /> */}
          <StatCard title="Account Status" value="Active" />
        </div>

        {/* ---------------- MONTH SELECTOR ---------------- */}
        <div className="bg-white rounded-2xl shadow p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Monthly Analytics</h2>

          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="border rounded-lg px-4 py-2 font-medium"
          />
        </div>

        {/* ---------------- SUMMARY ---------------- */}
        {summary && (
          <div className="grid md:grid-cols-5 gap-6">
            <SummaryCard label="Income" value={summary.totalIncome} positive />
            <SummaryCard label="Expense" value={summary.totalExpense} />
            <SummaryCard label="Net Balance" value={summary.netBalance} highlight />
            <SummaryCard
              label="Budget Limit"
              value={summary.budgetLimit ?? '—'}
            />
            <SummaryCard
              label="Remaining"
              value={summary.budgetRemaining ?? '—'}
            />
          </div>
        )}

        {/* ---------------- CATEGORY SPLIT ---------------- */}
        <div className="bg-white rounded-2xl shadow p-8">
          <h3 className="text-xl font-bold text-slate-900 mb-4">
            Category-wise Expense Split
          </h3>

          {categorySplit.length === 0 ? (
            <p className="text-slate-500">No expenses recorded for this month.</p>
          ) : (
            <div className="space-y-3">
              {categorySplit.map(cat => (
                <div
                  key={cat.category}
                  className="flex justify-between items-center border-b pb-2"
                >
                  <span className="font-semibold text-slate-700">
                    {cat.category}
                  </span>
                  <span className="font-bold text-slate-900">
                    ₹{cat.total.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ---------------- QUICK ACTIONS ---------------- */}
        <div className="grid md:grid-cols-3 gap-6">
          <ActionCard to="/budget" title="Manage Budgets" />
          <ActionCard to="/transactions" title="View Transactions" />
          <ActionCard to="/settings" title="Edit Profile" />
        </div>

      </div>
    </div>
  )
}

/* ---------------- COMPONENTS ---------------- */

function StatCard({ title, value }) {
  return (
    <div className="bg-white rounded-2xl shadow p-6 text-center">
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm text-slate-600 mt-1">{title}</div>
    </div>
  )
}

function SummaryCard({ label, value, positive, highlight }) {
  return (
    <div className="bg-white rounded-2xl shadow p-6 text-center">
      <div
        className={`text-2xl font-bold ${
          positive
            ? 'text-emerald-600'
            : highlight
            ? 'text-indigo-600'
            : 'text-slate-900'
        }`}
      >
        {typeof value === 'number' ? `₹${value.toLocaleString()}` : value}
      </div>
      <div className="text-sm text-slate-600 mt-1">{label}</div>
    </div>
  )
}

function ActionCard({ to, title }) {
  return (
    <Link
      to={to}
      className="bg-white rounded-2xl shadow p-6 text-center hover:shadow-lg transition"
    >
      <h3 className="font-bold text-slate-900">{title}</h3>
    </Link>
  )
}
