import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getCsrfToken } from '../services/auth.js'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { isAuthenticated, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (isAuthenticated) return <Navigate to={location.state?.from || '/account'} replace />

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (isRegister && form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (isRegister && form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setBusy(true)
    try {
      if (isRegister) await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      else await login({ email: form.email.trim(), password: form.password })
      navigate(location.state?.from || '/account', { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Authentication failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="container page-section auth-page">
      <div className="auth-card">
        <p className="eyebrow">{isRegister ? 'Join the exchange' : 'Welcome back'}</p>
        <h1>{isRegister ? 'Create your account.' : 'Sign in to your account.'}</h1>
        <p className="auth-intro">{isRegister ? 'Register to save horses and manage listings.' : 'Continue where you left off.'}</p>
        <form className="auth-form" onSubmit={submit}>
          <input type="hidden" name="_csrf" value={getCsrfToken()} />
          {isRegister && <label>Full name<input name="name" value={form.name} onChange={updateField} required minLength="2" autoComplete="name" /></label>}
          <label>{isRegister ? 'Email' : 'Email address'}<input name="email" type="email" value={form.email} onChange={updateField} required autoComplete="email" /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={updateField} required minLength={isRegister ? '8' : undefined} autoComplete={isRegister ? 'new-password' : 'current-password'} /></label>
          {isRegister && <label>Confirm password<input name="confirmPassword" type="password" value={form.confirmPassword} onChange={updateField} required minLength="8" autoComplete="new-password" /></label>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-dark auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign In'}{isRegister && <span> ↗</span>}</button>
        </form>
        {!isRegister && <hr className="auth-divider" />}
        <p className="auth-switch">{isRegister ? 'Already have an account?' : "Don't have an account?"} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Sign up'}</Link></p>
        {isRegister ? (
          <p className="demo-notice">{import.meta.env.VITE_AUTH_API_URL ? 'Connected authentication API.' : 'Demo mode: accounts and password hashes are stored in this browser. A production backend is required for real security.'}</p>
        ) : !import.meta.env.VITE_AUTH_API_URL ? (
          <aside className="auth-demo-accounts" aria-label="Demo accounts">
            <p>This is a demo program, so you can use either set of credentials to test the app. Changes are saved only in this browser.</p>
            <h2>Demo Accounts:</h2>
            <ul>
              <li><strong>Admin:</strong> admin@example.com / any password</li>
              <li><strong>User:</strong> user@example.com / any password</li>
            </ul>
          </aside>
        ) : <p className="demo-notice auth-api-note">Connected authentication API.</p>}
      </div>
    </section>
  )
}
