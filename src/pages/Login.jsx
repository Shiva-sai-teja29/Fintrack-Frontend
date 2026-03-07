import { useState, useEffect } from 'react'
import { isAuthenticated, login } from '../services/auth'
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

export default function Login() {
  const navigate = useNavigate()

  const [loginType, setLoginType] = useState('username')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [step, setStep] = useState('login') // 'login' | 'forgot' | 'reset'
  const [forgotEmail, setForgotEmail] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState({ text: '', type: '' })

  useEffect(() => {
    if (isAuthenticated() === true) navigate('/UserDashboard', { replace: true })
  }, [navigate])

  const showMsg = (text, type = 'error') => setMessage({ text, type })

  const allPasswordRulesPassed = passwordRules.every(r => r.test(newPassword))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = loginType === 'username' ? { username, password } : { email, password }
      await login(loginType, payload)
      navigate('/UserDashboard', { replace: true })
    } catch {
      setError('Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    if (!forgotEmail) return showMsg('Please enter your email.')
    setLoading(true)
    try {
      const res = await api.post(`/forgot-password?mail=${forgotEmail}`)
      
      if (res.status === 200) {
        showMsg('Reset token sent to your email!', 'success')
        setStep('reset')
      } else {
        showMsg('Email not found or request failed.')
      }
    } catch {
      showMsg('Server error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async () => {
    if (!resetToken || !newPassword || !confirmPassword) return showMsg('Please fill all fields.')
    if (!allPasswordRulesPassed) return showMsg('Password does not meet all requirements.')
    if (newPassword !== confirmPassword) return showMsg('Passwords do not match.')
    setLoading(true)
    try {
      const res = await api.post(`/reset-password?token=${resetToken}&newPassword=${newPassword}&mail=${forgotEmail}`)
      if (res.status === 200) {
        showMsg('Password reset successful! Redirecting...', 'success')
        setTimeout(() => {
          setStep('login'); setMessage({ text: '', type: '' })
          setForgotEmail(''); setResetToken(''); setNewPassword(''); setConfirmPassword('')
        }, 2000)
      } else {
        showMsg('Invalid token or request failed.')
      }
    } catch {
      showMsg('Server error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full rounded-md border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200"

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-slate-900 px-4 transition-colors duration-300">
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-slate-800 p-8 shadow-lg border dark:border-slate-700">

        {/* ───── LOGIN ───── */}
        {step === 'login' && (
          <>
            <h2 className="mb-6 text-center text-2xl font-bold text-gray-800 dark:text-white">
              Sign in to your account
            </h2>

            {error && (
              <div className="mb-4 rounded-md bg-red-50 dark:bg-red-900/30 px-4 py-2 text-sm text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={submit} className="space-y-4">
              {loginType === 'username' ? (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Username</label>
                  <input type="text" placeholder="Enter username" value={username}
                    onChange={e => setUsername(e.target.value)} required className={inputClass} />
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Email</label>
                  <input type="email" placeholder="Enter email" value={email}
                    onChange={e => setEmail(e.target.value)} required className={inputClass} />
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Password</label>
                <input type="password" placeholder="Enter password" value={password}
                  onChange={e => setPassword(e.target.value)} required className={inputClass} />
              </div>

              <button type="submit" disabled={loading}
                className="w-full rounded-md bg-indigo-600 hover:bg-indigo-700 py-2 text-sm font-semibold text-white disabled:opacity-70 transition-colors duration-200">
                {loading ? 'Signing in...' : 'Login'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
              {loginType === 'username' ? 'Login with Email?' : 'Login with Username?'}{' '}
              <span onClick={() => setLoginType(loginType === 'username' ? 'email' : 'username')}
                className="cursor-pointer font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                Click here
              </span>
            </p>

            <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
              Forgot password?{' '}
              <span onClick={() => { setStep('forgot'); setMessage({ text: '', type: '' }) }}
                className="cursor-pointer font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                Click here
              </span>
            </p>

            <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
              Don't have an account?{' '}
              <span onClick={() => navigate('/register')}
                className="cursor-pointer font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                Register
              </span>
            </p>
          </>
        )}

        {/* ───── FORGOT PASSWORD ───── */}
        {step === 'forgot' && (
          <>
            <h2 className="mb-2 text-center text-2xl font-bold text-gray-800 dark:text-white">Forgot Password</h2>
            <p className="mb-6 text-center text-sm text-gray-500 dark:text-gray-400">
              Enter your email and we'll send you a reset token.
            </p>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Email</label>
                <input type="email" placeholder="Enter your email" value={forgotEmail}
                  onChange={e => setForgotEmail(e.target.value)} className={inputClass} />
              </div>

              {message.text && (
                <p className={`text-sm ${message.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                  {message.text}
                </p>
              )}

              <button onClick={handleForgotPassword} disabled={loading}
                className="w-full rounded-md bg-indigo-600 hover:bg-indigo-700 py-2 text-sm font-semibold text-white disabled:opacity-70 transition-colors duration-200">
                {loading ? 'Sending...' : 'Send Reset Token'}
              </button>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                <span onClick={() => setStep('login')}
                  className="cursor-pointer font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                  ← Back to Login
                </span>
              </p>
            </div>
          </>
        )}

        {/* ───── RESET PASSWORD ───── */}
        {step === 'reset' && (
          <>
            <h2 className="mb-2 text-center text-2xl font-bold text-gray-800 dark:text-white">Reset Password</h2>
            <p className="mb-6 text-center text-sm text-gray-500 dark:text-gray-400">
              Enter the token from your email and set a new password.
            </p>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Reset Token</label>
                <input type="text" placeholder="Enter reset token" value={resetToken}
                  onChange={e => setResetToken(e.target.value)} className={inputClass} />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className={`${inputClass} ${newPassword && (allPasswordRulesPassed ? 'border-green-500 focus:ring-green-500' : 'border-red-400 focus:ring-red-400')}`}
                />
                {/* ✅ Real-time password strength checker */}
                <PasswordStrengthChecker password={newPassword} />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className={`${inputClass} ${confirmPassword && (confirmPassword === newPassword ? 'border-green-500 focus:ring-green-500' : 'border-red-400 focus:ring-red-400')}`}
                />
                {confirmPassword && (
                  <p className={`mt-1 text-xs ${confirmPassword === newPassword ? 'text-green-500' : 'text-red-400'}`}>
                    {confirmPassword === newPassword ? '✅ Passwords match' : '❌ Passwords do not match'}
                  </p>
                )}
              </div>

              {message.text && (
                <p className={`text-sm ${message.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                  {message.text}
                </p>
              )}

              <button
                onClick={handleResetPassword}
                disabled={loading || !allPasswordRulesPassed || newPassword !== confirmPassword}
                className="w-full rounded-md bg-indigo-600 hover:bg-indigo-700 py-2 text-sm font-semibold text-white disabled:opacity-70 transition-colors duration-200"
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>

              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                <span onClick={() => setStep('forgot')}
                  className="cursor-pointer font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                  ← Back
                </span>
              </p>
            </div>
          </>
        )}

      </div>
    </div>
  )
}