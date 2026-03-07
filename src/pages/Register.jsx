import { useState, useEffect, useRef } from 'react'
import { register } from '../services/auth'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'

const passwordRules = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'Uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { label: 'Lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { label: 'At least one digit (0-9)', test: (p) => /\d/.test(p) },
  { label: 'Special character (@#$%^&+=!)', test: (p) => /[@#$%^&+=!]/.test(p) },
]

function PasswordStrengthChecker({ password }) {
  if (!password) return null
  return (
    <ul className="mt-2 space-y-1">
      {passwordRules.map((rule, i) => {
        const passed = rule.test(password)
        return (
          <li key={i} className={`flex items-center gap-2 text-xs ${passed ? 'text-green-500' : 'text-red-400'}`}>
            <span>{passed ? '✅' : '❌'}</span>
            {rule.label}
          </li>
        )
      })}
    </ul>
  )
}

export default function Register() {
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Username availability
  const [usernameStatus, setUsernameStatus] = useState('') // '' | 'checking' | 'available' | 'taken' | 'error'
  const debounceRef = useRef(null)

  const allPasswordRulesPassed = passwordRules.every(r => r.test(password))
  const passwordsMatch = password && confirmPassword && password === confirmPassword

  // ── Debounced username check ──
  useEffect(() => {
    if (!username || username.length < 3) {
      setUsernameStatus('')
      return
    }

    setUsernameStatus('checking')
    clearTimeout(debounceRef.current)
    
    debounceRef.current = setTimeout(async () => {
  try {
    const res = await api.get(`/auth/check-username?username=${username}`)
    // expects { available: true } or { available: false }
    setUsernameStatus(res.data.available ? 'available' : 'taken')
  } catch {
    setUsernameStatus('error')
  }
}, 500)

    return () => clearTimeout(debounceRef.current)
  }, [username])

  const submit = async (e) => {
    e.preventDefault()
    setError('')

    if (!allPasswordRulesPassed) return setError('Password does not meet all requirements.')
    if (!passwordsMatch) return setError('Passwords do not match.')
    if (usernameStatus === 'taken') return setError('Username is already taken.')
    if (usernameStatus === 'checking') return setError('Please wait for username check to complete.')

    setLoading(true)
    try {
      await register({ username, email, password })
      navigate('/login', { replace: true })
    } catch {
      setError('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full rounded-md border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200"

  const usernameStatusUI = {
    checking: { text: '⏳ Checking availability...', color: 'text-gray-400' },
    available: { text: '✅ Username is available', color: 'text-green-500' },
    taken:     { text: '❌ Username is already taken', color: 'text-red-400' },
    error:     { text: '⚠️ Could not verify username', color: 'text-yellow-500' },
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-slate-900 px-4 transition-colors duration-300">
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-800 p-8 shadow-lg border dark:border-slate-700 transition-colors duration-300">

        <h2 className="mb-6 text-center text-2xl font-bold text-gray-800 dark:text-white">
          Create your account
        </h2>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 dark:bg-red-900/30 px-4 py-2 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">

          {/* Username with live check */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Username</label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              className={`${inputClass} ${
                usernameStatus === 'available' ? 'border-green-500 focus:ring-green-500' :
                usernameStatus === 'taken'     ? 'border-red-400 focus:ring-red-400' : ''
              }`}
            />
            {/* Live status message */}
            {usernameStatus && (
              <p className={`mt-1 text-xs ${usernameStatusUI[usernameStatus].color}`}>
                {usernameStatusUI[usernameStatus].text}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Email</label>
            <input type="email" placeholder="Enter email" value={email}
              onChange={e => setEmail(e.target.value)} required className={inputClass} />
          </div>

          {/* Password with strength checker */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Password</label>
            <input
              type="password"
              placeholder="Create password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              className={`${inputClass} ${password && (allPasswordRulesPassed ? 'border-green-500 focus:ring-green-500' : 'border-red-400 focus:ring-red-400')}`}
            />
            {/* ✅ Real-time password rules */}
            <PasswordStrengthChecker password={password} />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
              className={`${inputClass} ${confirmPassword && (passwordsMatch ? 'border-green-500 focus:ring-green-500' : 'border-red-400 focus:ring-red-400')}`}
            />
            {confirmPassword && (
              <p className={`mt-1 text-xs ${passwordsMatch ? 'text-green-500' : 'text-red-400'}`}>
                {passwordsMatch ? '✅ Passwords match' : '❌ Passwords do not match'}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !allPasswordRulesPassed || !passwordsMatch || usernameStatus === 'taken' || usernameStatus === 'checking'}
            className="w-full rounded-md bg-indigo-600 hover:bg-indigo-700 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70 transition-colors duration-200"
          >
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Already a user?{' '}
          <span onClick={() => navigate('/login')}
            className="cursor-pointer font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
            Login
          </span>
        </p>
      </div>
    </div>
  )
}