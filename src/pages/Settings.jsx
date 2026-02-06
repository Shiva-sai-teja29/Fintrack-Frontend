import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { Toast } from '../components/Toast'

export default function Settings() {
  const navigate = useNavigate()

  /* ================= PROFILE UPDATE ================= */
  const [form, setForm] = useState({
    oldPassword: '',
    newUsername: '',
    newEmail: '',
    newPassword: ''
  })

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleUpdate = async () => {
    try {
      await api.put('/user', form)
      showToast('Profile updated. Please login again.', 'success')
      setTimeout(() => {
        localStorage.removeItem('token')
        navigate('/login')
      }, 1500)
    } catch (err) {
      showToast(err.response?.data || 'Update failed', 'error')
    }
  }

  /* ================= PREFERENCES ================= */
  const [preferences, setPreferences] = useState({
    currency: '',
    timezone: '',
    language: '',
    emailNotifications: false,
    pushNotifications: false
  })

  // UI-only preference
  const [theme, setTheme] = useState(
    localStorage.getItem('theme') || 'light'
  )

  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState({
    message: '',
    type: 'info'
  })

  const showToast = (message, type = 'info') => {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type }), 3000)
  }

  /* -------- Load preferences from backend -------- */
  useEffect(() => {
    api.get('/users/preferences')
      .then(res => setPreferences(res.data))
      .catch(() => showToast('Failed to load preferences', 'error'))
  }, [])

  /* -------- Save preferences (partial update) -------- */
  const savePreferences = async () => {
    if (loading) return

    try {
      setLoading(true)
      // send ONLY backend-related preferences
      await api.put('/users/preferences', preferences)
      // theme is frontend-only
      localStorage.setItem('theme', theme)
      showToast('Preferences saved successfully', 'success')
    } catch {
      showToast('Failed to save preferences', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Toast message={toast.message} type={toast.type} />
        
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Settings
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Manage your account, profile, and preferences easily.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* ================= UPDATE PROFILE ================= */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Profile</h2>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Password *</label>
                  <input
                    type="password"
                    name="oldPassword"
                    placeholder="Enter current password"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50"
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Username</label>
                  <input
                    type="text"
                    name="newUsername"
                    placeholder="Enter new username"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50"
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Email</label>
                  <input
                    type="email"
                    name="newEmail"
                    placeholder="Enter new email"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50"
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    placeholder="Enter new password"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50/50"
                    onChange={handleChange}
                  />
                </div>

                <button
                  onClick={handleUpdate}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 transform hover:scale-[1.02] transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Update Profile & Logout
                </button>
              </div>
            </div>
          </div>

          {/* ================= PREFERENCES ================= */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-sm border border-white/50 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Preferences</h2>
              </div>

              <div className="space-y-6">
                {/* Currency */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Currency</label>
                  <select
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 appearance-none bg-no-repeat bg-right"
                    value={preferences.currency}
                    onChange={e => setPreferences({ ...preferences, currency: e.target.value })}
                  >
                    <option value="">Select Currency</option>
                    <option value="INR">₹ INR (Indian Rupee)</option>
                    <option value="USD">$ USD (US Dollar)</option>
                    <option value="EUR">€ EUR (Euro)</option>
                  </select>
                </div>

                {/* Timezone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Timezone</label>
                  <select
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 appearance-none bg-no-repeat bg-right"
                    value={preferences.timezone}
                    onChange={e => setPreferences({ ...preferences, timezone: e.target.value })}
                  >
                    <option value="">Select Timezone</option>
                    <option value="ASIA_KOLKATA">Asia / Kolkata (IST)</option>
                    <option value="EUROPE_LONDON">Europe / London (GMT)</option>
                    <option value="AMERICA_NEW_YORK">America / New York (EST)</option>
                    <option value="UTC">UTC (Coordinated Universal Time)</option>
                  </select>
                </div>

                {/* Language */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Language</label>
                  <select
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 appearance-none bg-no-repeat bg-right"
                    value={preferences.language}
                    onChange={e => setPreferences({ ...preferences, language: e.target.value })}
                  >
                    <option value="">Select Language</option>
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi)</option>
                  </select>
                </div>

                {/* Notifications */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">Notifications</label>
                  <div className="space-y-3 p-4 bg-gray-50/50 rounded-xl">
                    <label className="flex items-center gap-3 p-3 hover:bg-white/50 rounded-lg cursor-pointer transition-colors">
                      <div className="w-5 h-5 rounded border-2 border-gray-300 flex items-center justify-center">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={preferences.emailNotifications}
                          onChange={e => setPreferences({
                            ...preferences,
                            emailNotifications: e.target.checked
                          })}
                        />
                        {preferences.emailNotifications && (
                          <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-900">Email Notifications</span>
                    </label>

                    <label className="flex items-center gap-3 p-3 hover:bg-white/50 rounded-lg cursor-pointer transition-colors">
                      <div className="w-5 h-5 rounded border-2 border-gray-300 flex items-center justify-center">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={preferences.pushNotifications}
                          onChange={e => setPreferences({
                            ...preferences,
                            pushNotifications: e.target.checked
                          })}
                        />
                        {preferences.pushNotifications && (
                          <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <span className="text-sm font-medium text-gray-900">Push Notifications</span>
                    </label>
                  </div>
                </div>

                {/* Theme */}
                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Theme</label>
                  <select
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 bg-gray-50/50 appearance-none bg-no-repeat bg-right"
                    value={theme}
                    onChange={e => setTheme(e.target.value)}
                  >
                    <option value="light">☀️ Light Theme</option>
                    <option value="dark">🌙 Dark Theme</option>
                  </select>
                </div> */}

                <button
                  onClick={savePreferences}
                  disabled={loading}
                  className={`w-full py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] ${
                    loading 
                      ? 'bg-gray-400 cursor-not-allowed opacity-70' 
                      : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white'
                  }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Saving...
                    </span>
                  ) : (
                    'Save Preferences'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
