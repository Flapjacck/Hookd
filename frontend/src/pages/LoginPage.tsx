import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth'
import { ApiError } from '../api/client'
import Logo from '../components/Logo'

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname || '/'

  if (user) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <span className="label text-signal">Active Session</span>
        <h1 className="mt-2 text-3xl font-serif text-ink">
          You are already signed in
        </h1>
        <p className="mt-3 text-sm text-muted">
          Signed in as <strong>{user.displayName}</strong> ({user.email}).
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <button
            type="button"
            onClick={() => navigate(from, { replace: true })}
            className="cursor-pointer rounded bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-signal transition-colors"
          >
            Continue to {from === '/' ? 'Home' : from}
          </button>
        </div>
      </div>
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setError('Please enter your email address.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      await login(trimmedEmail, password)
      navigate(from, { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to log in. Please check your connection.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-12">
      <div className="rounded border border-rule bg-card p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <Logo className="h-10 w-10 text-ink mb-2" />
          <span className="label text-muted">Account Access</span>
          <h1 className="mt-1 text-3xl font-serif text-ink">Log in to Hookd</h1>
          <p className="mt-1 text-sm text-muted">
            Enter your email and password to access your hooks.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded border border-alert/30 bg-alert/10 px-4 py-3 text-xs text-alert font-medium"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block label text-muted mb-1"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border border-rule bg-card px-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink transition-colors"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="login-password"
                className="label text-muted"
              >
                Password
              </label>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-rule bg-card px-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded bg-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-signal disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-rule pt-4 text-xs text-muted">
          <span>New to Hookd?</span>
          <Link
            to="/signup"
            className="font-semibold text-signal hover:underline"
          >
            Create an account &rarr;
          </Link>
        </div>
      </div>
    </div>
  )
}
