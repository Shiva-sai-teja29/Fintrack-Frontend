import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import Loader from '../components/Loader'

export default function MonthlyBudgets() {
  const [allBudgets, setAllBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  const navigate = useNavigate()

  useEffect(() => {
    loadBudgets()
  }, [selectedYear])

  const loadBudgets = async () => {
    try {
      setLoading(true)
      const res = await api.get('/analytics/monthlyLimit')
      setAllBudgets(res.data)
    } catch (error) {
      console.error('Failed to load budgets:', error)
    } finally {
      setLoading(false)
    }
  }

  const yearBudgets = allBudgets.filter(budget =>
    budget.month.startsWith(selectedYear.toString())
  )

  const budgetMap = Object.fromEntries(
    yearBudgets.map(b => [b.month.slice(5, 7), b.monthlyLimit])
  )

  const months = Array.from({ length: 12 }, (_, i) =>
    (i + 1).toString().padStart(2, '0')
  )

  if (loading) return <Loader text="Loading budgets..." />

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-12 px-4 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">

        {/* ---------- HEADER ---------- */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-white/50 dark:border-slate-700 rounded-3xl p-8 shadow-xl mb-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">

            <div>
              <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-slate-900 via-purple-900 to-blue-900 dark:from-white dark:via-purple-200 dark:to-blue-200 bg-clip-text text-transparent">
                Monthly Budgets
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 font-medium mt-2">
                View and compare your budgets year-wise
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(Number(e.target.value))}
                className="px-5 py-3 rounded-2xl bg-white dark:bg-slate-700 dark:text-white border border-gray-300 dark:border-slate-600 font-bold shadow hover:shadow-lg focus:ring-4 focus:ring-blue-500/30 outline-none transition-colors"
              >
                {Array.from({ length: 47 }, (_, i) => selectedYear - 23 + i).map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>

              <button
                onClick={() => navigate('/edit')}
                className="px-6 py-3 rounded-2xl font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-700 shadow-lg hover:shadow-xl hover:scale-[1.03] transition-all duration-300"
              >
                ✏️ Edit Budgets
              </button>
            </div>
          </div>
        </div>

        {/* ---------- MONTHLY CARDS ---------- */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
          {months.map(monthNum => {
            const limit = budgetMap[monthNum]
            const monthName = new Date(selectedYear, monthNum - 1).toLocaleString('default', { month: 'long' })

            return (
              <div
                key={monthNum}
                className={`rounded-3xl p-6 shadow-xl border transition-all hover:-translate-y-1 ${
                  limit
                    ? 'bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-900/30 dark:to-blue-900/30 border-emerald-200 dark:border-emerald-700'
                    : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-black text-lg text-gray-900 dark:text-white">{monthName}</h3>
                  <span className={`w-3 h-3 rounded-full ${limit ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-slate-600'}`} />
                </div>

                {limit ? (
                  <div className="text-center">
                    <div className="text-3xl font-black text-emerald-700 dark:text-emerald-400">
                      ₹{Number(limit).toLocaleString()}
                    </div>
                    <div className="text-sm text-emerald-800 dark:text-emerald-500 font-semibold mt-1">
                      Monthly Limit
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 dark:text-gray-500 font-medium py-8">
                    No Budget Set
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* ---------- SUMMARY ---------- */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-xl text-center border dark:border-slate-700">
            <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{yearBudgets.length}</div>
            <div className="text-sm font-bold text-gray-600 dark:text-gray-400">Budgets Set</div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-xl text-center border dark:border-slate-700">
            <div className="text-3xl font-black text-gray-600 dark:text-gray-300">{12 - yearBudgets.length}</div>
            <div className="text-sm font-bold text-gray-600 dark:text-gray-400">Months Left</div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-xl text-center border dark:border-slate-700">
            <div className="text-3xl font-black text-slate-800 dark:text-white">
              ₹{yearBudgets.reduce((s, b) => s + b.monthlyLimit, 0).toLocaleString()}
            </div>
            <div className="text-sm font-bold text-gray-600 dark:text-gray-400">Total Budget</div>
          </div>
        </div>

      </div>
    </div>
  )
}
