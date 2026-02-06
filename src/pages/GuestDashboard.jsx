import { useNavigate } from 'react-router-dom'

export default function GuestDashboard() {
  const navigate = useNavigate()

  return (
<div className="min-h-screen bg-gradient-to-br 
  from-slate-50 to-indigo-100
  dark:from-slate-900 dark:to-slate-800">
      
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-24 text-center">
        <h1 className="text-5xl lg:text-6xl font-black bg-gradient-to-r from-slate-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent mb-6">
          Take Control of Your Money
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-10">
          FinTrack helps you track income, control expenses, set budgets,
          and gain clear insights into your financial life — all in one place.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <button
            onClick={() => navigate('/login')}
            className="px-10 py-4 text-lg font-semibold text-white rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
          >
            Login
          </button>

          <button
            onClick={() => navigate('/register')}
            className="px-10 py-4 text-lg font-semibold rounded-2xl border-2 border-blue-600 text-blue-600 hover:bg-blue-50 transition-all"
          >
            Create Free Account
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="grid md:grid-cols-3 gap-8">
          
          <Feature
            title="Smart Expense Tracking"
            desc="Track where your money goes with category-wise analytics and monthly insights."
            icon="💳"
          />

          <Feature
            title="Monthly Budgets"
            desc="Set monthly limits and instantly see how much you can still spend."
            icon="📊"
          />

          <Feature
            title="Visual Analytics"
            desc="Pie charts and summaries that make your finances easy to understand."
            icon="📈"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-700 py-20 text-center text-white">
        <h2 className="text-4xl font-bold mb-4">
          Ready to manage money better?
        </h2>
        <p className="text-lg mb-8 opacity-90">
          Join FinTrack today and bring clarity to your finances.
        </p>
        <button
          onClick={() => navigate('/register')}
          className="px-12 py-4 bg-white text-blue-700 font-bold rounded-2xl shadow-xl hover:scale-105 transition-all"
        >
          Get Started
        </button>
      </section>
    </div>
  )
}

function Feature({ title, desc, icon }) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{desc}</p>
    </div>
  )
}
