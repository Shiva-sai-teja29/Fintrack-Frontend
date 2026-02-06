import { useEffect, useState } from 'react'
import api from '../services/api'
import { PieChart, Pie, Tooltip, Cell, ResponsiveContainer } from 'recharts'

export default function UserDashboard() {
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })

  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
    budgetLimit: null,
    budgetRemaining: null
  })

  const [analyticsData, setAnalyticsData] = useState([])
  const [budgetLimit, setBudgetLimit] = useState(0)
  const [spent, setSpent] = useState(0)
  const [loadingSummary, setLoadingSummary] = useState(false)
  const [loadingAnalytics, setLoadingAnalytics] = useState(false)

  useEffect(() => {
    if (!month) return

    // fetch summary
    setLoadingSummary(true)
    api
      .get(`/analytics/summary?month=${month}`)
      .then(res => {
        setSummary(res.data)
        setSpent(res.data?.totalExpense ?? 0)
      })
      .finally(() => setLoadingSummary(false))

    // fetch category split for pie chart
    setLoadingAnalytics(true)
    api
      .get(`/analytics/category-split`, { params: { month } })
      .then(res => setAnalyticsData(Array.isArray(res.data) ? res.data : []))
      .finally(() => setLoadingAnalytics(false))

    // fetch monthly budget limit
    api
      .get(`/analytics/monthlyLimit/${month}`)
      .then(res => setBudgetLimit(res.data?.monthlyLimit ?? 0))
  }, [month])

  const budgetPercent = budgetLimit ? Math.min((spent / budgetLimit) * 100, 100) : 0
  const formatCurrency = value => (value === null ? 'Not Set' : `₹ ${value.toLocaleString()}`)

  const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4']

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header + Month Selector */}
        <div className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-3xl p-8 shadow-xl mb-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-slate-900 via-purple-900 to-blue-900 bg-clip-text text-transparent mb-2 tracking-tight">
                Dashboard
              </h1>
              <p className="text-xl text-gray-600 font-medium">Your financial overview at a glance</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500 bg-gray-100/50 px-4 py-2 rounded-2xl backdrop-blur-sm">
                {month}
              </div>
              <select
                value={month}
                onChange={e => setMonth(e.target.value)}
                className="px-6 py-3 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl text-lg font-semibold text-gray-900 shadow-lg hover:shadow-xl transition-all duration-300 focus:ring-4 focus:ring-blue-500/30 focus:outline-none"
              >
                {Array.from({ length: 12 }, (_, i) => {
                  const date = new Date()
                  date.setMonth(date.getMonth() - i)
                  const year = date.getFullYear()
                  const mon = String(date.getMonth() + 1).padStart(2, '0')
                  return <option key={`${year}-${mon}`} value={`${year}-${mon}`}>{`${year}-${mon}`}</option>
                })}
              </select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          <DashboardCard 
            title="Total Income" 
            value={loadingSummary ? 'Loading...' : formatCurrency(summary.totalIncome)}
            color="from-emerald-500 to-teal-600"
            icon="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            loading={loadingSummary}
          />
          <DashboardCard 
            title="Total Expense" 
            value={loadingSummary ? 'Loading...' : formatCurrency(summary.totalExpense)}
            color="from-red-500 to-pink-600"
            icon="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            loading={loadingSummary}
          />
          <DashboardCard 
            title="Net Balance" 
            value={loadingSummary ? 'Loading...' : formatCurrency(summary.netBalance)}
            color="from-blue-500 to-indigo-600"
            icon="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            loading={loadingSummary}
          />
          <DashboardCard 
            title="Budget Limit" 
            value={loadingSummary ? 'Loading...' : formatCurrency(summary.budgetLimit)}
            color="from-purple-500 to-violet-600"
            icon="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            loading={loadingSummary}
          />
          <DashboardCard 
            title="Remaining Budget"
            value={loadingSummary ? 'Loading...' : formatCurrency(summary.budgetRemaining)}
            color={summary.budgetRemaining !== null && summary.budgetRemaining < 0 ? "from-red-500 to-orange-500" : "from-emerald-500 to-teal-600"}
            icon="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            loading={loadingSummary}
          />
        </div>

        {/* Analytics Section */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Pie Chart */}
          <div className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Spending by Category
              </h3>
              {loadingAnalytics && (
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl animate-pulse flex items-center justify-center">
                  <svg className="w-6 h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </div>
              )}
            </div>

            {loadingAnalytics ? (
              <div className="flex items-center justify-center h-80 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl">
                <div className="text-gray-500 text-lg">Loading analytics...</div>
              </div>
            ) : analyticsData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-80 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl text-center">
                <svg className="w-20 h-20 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="text-gray-500 font-medium">No spending data available</p>
                <p className="text-sm text-gray-400 mt-1">Track your transactions to see insights</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={analyticsData}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={110}
                    innerRadius={60}
                    paddingAngle={3}
                  >
                    {analyticsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Budget Progress */}
          <div className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  Monthly Budget
                </h3>
                <p className="text-gray-600">Track your spending progress</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Progress Bar */}
              <div className="relative">
                <div className="w-full bg-gradient-to-r from-gray-200 to-gray-300 rounded-3xl h-4 shadow-inner overflow-hidden">
                  <div
                    className={`h-4 rounded-3xl shadow-lg transition-all duration-1000 overflow-hidden ${
                      budgetPercent > 80 
                        ? 'bg-gradient-to-r from-red-500 to-orange-500' 
                        : budgetPercent > 50 
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                        : 'bg-gradient-to-r from-emerald-500 to-teal-600'
                    }`}
                    style={{ width: `${budgetPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-gray-600 font-medium">₹{spent.toLocaleString()}</span>
                  <span className="text-gray-600 font-medium">₹{budgetLimit.toLocaleString()}</span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-lg font-bold ${
                    budgetPercent > 80 ? 'text-red-600' : budgetPercent > 50 ? 'text-yellow-600' : 'text-emerald-600'
                  }`}>
                    {budgetPercent.toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* Budget Info */}
              <div className="grid md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                <div className="text-center p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl">
                  <div className="text-2xl font-bold text-emerald-700">₹{(budgetLimit - spent).toLocaleString()}</div>
                  <div className="text-sm text-emerald-600 font-medium">Remaining</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl">
                  <div className="text-2xl font-bold text-gray-900">{budgetPercent.toFixed(0)}%</div>
                  <div className="text-sm text-gray-600 font-medium">Utilized</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* Enhanced Reusable Card */
function DashboardCard({ title, value, color, icon, loading }) {
  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-3xl p-6 shadow-xl animate-pulse hover:shadow-2xl transition-all duration-300">
        <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
        <div className="h-8 bg-gray-200 rounded w-32"></div>
      </div>
    )
  }

  return (
    <div className="group bg-white/80 backdrop-blur-sm border border-white/50 rounded-3xl p-6 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden relative">
      {/* Background Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
      
      {/* Icon */}
      <div className="w-14 h-14 bg-gradient-to-br from-white/80 to-white/40 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg mb-4 group-hover:scale-110 transition-transform duration-300 border border-white/50">
        <svg className="w-8 h-8 text-white shadow-md" viewBox="0 0 24 24" fill="currentColor">
          <path d={icon} />
        </svg>
      </div>
      
      <h3 className="text-sm font-medium text-gray-600 mb-1 tracking-wide">{title}</h3>
      <p className="text-2xl lg:text-3xl font-black bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent drop-shadow-lg">
        {value}
      </p>
      
      {/* Sparkle effect */}
      <div className="absolute top-4 right-4 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 animate-ping" />
    </div>
  )
}
