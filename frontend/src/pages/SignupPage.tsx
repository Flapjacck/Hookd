import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Eye, EyeOff } from 'lucide-react'
import { ApiError } from '../api/client'
import { useAuth } from '../context/useAuth'
import PasswordAudit from '../components/PasswordAudit'

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isLengthValid = password.length >= 8 && password.length <= 72
  const hasLetters = /[a-zA-Z]/.test(password)
  const hasNumberOrSymbol = /[\d\W_]/.test(password)
  const isMatchValid = password.length > 0 && password === confirmPassword
  const hasStartedPassword = password.length > 0

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (isSubmitting) return

    if (!displayName.trim()) {
      setError('Display name is required.')
      return
    }
    if (!isLengthValid) {
      setError('Password must be between 8 and 72 characters.')
      return
    }
    if (!isMatchValid) {
      setError('Passwords do not match.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      await signup(email.trim(), password, displayName.trim())
      navigate('/', { replace: true })
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to create account. Check your connection.'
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
            Create your studio
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Publish audio hooks, follow creators, and build your liked crate.
          </p>
        </div>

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
              htmlFor="signup-name"
              className="block text-xs font-medium text-muted mb-1.5"
            >
              Display name
            </label>
            <input
              id="signup-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={50}
              required
              placeholder="Vinyl Architect"
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-signal focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-medium text-muted mb-1.5"
            >
              Email address
            </label>
            <input
              id="signup-email"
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
                htmlFor="signup-password"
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
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="signup-confirm"
              className="block text-xs font-medium text-muted mb-1.5"
            >
              Confirm password
            </label>
            <input
              id="signup-confirm"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
            />
          </div>

          <PasswordAudit
            isLengthValid={isLengthValid}
            hasLetters={hasLetters}
            hasNumberOrSymbol={hasNumberOrSymbol}
            isMatchValid={isMatchValid}
            hasStartedPassword={hasStartedPassword}
            confirmPasswordLength={confirmPassword.length}
          />

          <button
            type="submit"
            disabled={isSubmitting || !isLengthValid || !isMatchValid}
            className="w-full cursor-pointer rounded-full bg-hook px-5 py-3 text-xs font-semibold text-paper shadow-[0_10px_28px_-6px_rgba(228,255,58,0.45)] hover:brightness-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-ink hover:text-hook underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
