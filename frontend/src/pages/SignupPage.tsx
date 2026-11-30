import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import { ApiError } from '../api/client'
import Logo from '../components/Logo'

export default function SignupPage() {
  const { user, signup } = useAuth()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (user) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <span className="label text-signal">Active Session</span>
        <h1 className="mt-2 text-3xl font-serif text-ink">
          You already have an account
        </h1>
        <p className="mt-3 text-sm text-muted">
          Signed in as <strong>{user.displayName}</strong> ({user.email}).
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            to="/me"
            className="rounded bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-signal transition-colors"
          >
            Go to Your Profile
          </Link>
        </div>
      </div>
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmedName = displayName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      setError('Please provide a display name.')
      return
    }

    if (trimmedName.length > 50) {
      setError('Display name must not exceed 50 characters.')
      return
    }

    if (!trimmedEmail) {
      setError('Please enter your email address.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (password.length > 72) {
      setError('Password must not exceed 72 characters.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      await signup(trimmedEmail, password, trimmedName)
      navigate('/', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to create account. Please check your connection.')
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
          <span className="label text-muted">New Account</span>
          <h1 className="mt-1 text-3xl font-serif text-ink">Join Hookd</h1>
          <p className="mt-1 text-sm text-muted">
            Share and stream short-form audio hooks with the community.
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
              htmlFor="signup-name"
              className="block label text-muted mb-1"
            >
              Display Name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              required
              maxLength={50}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded border border-rule bg-card px-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink transition-colors"
              placeholder="e.g. John Coltrane"
            />
            <p className="mt-1 text-xs text-muted">Visible to other users on your hooks.</p>
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block label text-muted mb-1"
            >
              Email Address
            </label>
            <input
              id="signup-email"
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
            <label
              htmlFor="signup-password"
              className="block label text-muted mb-1"
            >
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border border-rule bg-card px-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink transition-colors"
            />
            <p className="mt-1 text-xs text-muted">Must be between 8 and 72 characters.</p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded bg-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-signal disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-rule pt-4 text-xs text-muted">
          <span>Already have an account?</span>
          <Link
            to="/login"
            className="font-semibold text-signal hover:underline"
          >
            Sign in &rarr;
          </Link>
        </div>
      </div>
    </div>
  )
}
