import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Eye, EyeOff } from 'lucide-react'
import { ApiError } from '../api/client'
import { useAuth } from '../context/useAuth'

interface LocationState {
  from?: { pathname: string }
  notice?: string
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LocationState | null) ?? null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (isSubmitting) return

    try {
      setIsSubmitting(true)
      setError('')
      await login(email.trim(), password)
      const destination = state?.from?.pathname || '/'
      navigate(destination, { replace: true })
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to sign in. Check your connection.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md studio-panel p-7 sm:p-8">
        <div className="border-b border-rule pb-5 mb-6">
          <h1 className="text-4xl font-serif text-ink tracking-[-0.02em]">
            Sign in to Hookd
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Access your studio uploads, likes, and following feed.
          </p>
        </div>

        {state?.notice && (
          <div
            className="mb-5 rounded-xl border border-hook/40 bg-hook/10 px-4 py-3 text-xs text-hook"
            role="status"
          >
            {state.notice}
          </div>
        )}

        {error && (
          <div
            className="mb-5 rounded-xl border border-alert/50 bg-alert/10 px-4 py-3 text-xs text-alert"
            role="alert"
          >
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-medium text-muted mb-1.5"
            >
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-signal focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="text-xs font-medium text-muted"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="cursor-pointer inline-flex items-center gap-1 text-xs text-muted hover:text-ink"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Show
                  </>
                )}
              </button>
            </div>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-full bg-hook px-5 py-3 text-xs font-semibold text-paper shadow-[0_10px_28px_-6px_rgba(228,255,58,0.45)] hover:brightness-95 transition disabled:opacity-50"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          New to Hookd?{' '}
          <Link
            to="/signup"
            className="font-medium text-ink hover:text-hook underline underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
