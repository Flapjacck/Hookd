import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import { ApiError } from '../api/client'
import Logo from '../components/Logo'
import PasswordAudit from '../components/PasswordAudit'

export default function SignupPage() {
  const { user, signup } = useAuth()
  const navigate = useNavigate()

  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Real-time password requirement evaluations
  const isLengthValid = password.length >= 8 && password.length <= 72
  const hasLetters = /[a-zA-Z]/.test(password)
  const hasNumberOrSymbol = /[\d\W_]/.test(password)
  const isMatchValid = password.length > 0 && password === confirmPassword
  const hasStartedPassword = password.length > 0

  if (user) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <span className="label hook-mark">Active Session</span>
        <h1 className="mt-4 text-4xl font-serif text-ink">
          You already have an active profile
        </h1>
        <p className="mt-3 text-sm text-muted font-sans">
          Signed in as <strong>{user.displayName}</strong> ({user.email}).
        </p>
        <div className="mt-8">
          <Link
            to="/me"
            className="inline-block rounded bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_#2d3cff] hover:bg-signal transition-all"
          >
            Go to Your Profile &rarr;
          </Link>
        </div>
      </div>
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmedName = displayName.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName || trimmedName.length > 50) {
      setError('Please provide a display name between 1 and 50 characters.')
      return
    }

    if (!trimmedEmail) {
      setError('Please enter your email address.')
      return
    }

    if (!isLengthValid) {
      setError('Password must be between 8 and 72 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please verify your entries.')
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
    <div className="mx-auto max-w-lg px-6 py-12">
      <div className="rounded-lg border-2 border-ink bg-card p-8 shadow-[6px_6px_0px_0px_rgba(17,17,17,1)]">
        {/* Editorial Masthead Header */}
        <div className="border-b-2 border-ink pb-5 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Logo className="h-8 w-8 text-signal" />
            <span className="font-serif text-2xl font-black tracking-tight text-ink">
              HOOKD
            </span>
          </div>
          <span className="label hook-mark inline-block text-[11px]">
            CREATOR &amp; LISTENER REGISTRY
          </span>
          <h1 className="mt-3 text-4xl font-serif text-ink tracking-tight">
            Claim Your Handle
          </h1>
          <p className="mt-1 text-xs text-muted font-sans">
            Stream, discover, and upload short-form hooks to the community.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="my-5 rounded border-l-4 border-alert bg-alert/10 p-3.5 text-xs text-ink font-medium"
          >
            <strong className="text-alert uppercase tracking-wider block mb-0.5">
              Attention Required
            </strong>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="signup-name" className="block label text-ink mb-1.5">
              Display Name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              maxLength={50}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded border-2 border-rule bg-paper/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-signal focus:bg-card focus:outline-none transition-colors"
              placeholder="e.g. Thelonious Monk"
            />
            <span className="mt-1 block text-[11px] text-muted">
              Appears on your uploads and public creator profile.
            </span>
          </div>

          <div>
            <label htmlFor="signup-email" className="block label text-ink mb-1.5">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded border-2 border-rule bg-paper/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-signal focus:bg-card focus:outline-none transition-colors"
              placeholder="you@domain.com"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="block label text-ink mb-1.5">
              Create Password
            </label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded border-2 border-rule bg-paper/50 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:bg-card focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="signup-confirm" className="block label text-ink mb-1.5">
              Confirm Password
            </label>
            <input
              id="signup-confirm"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full rounded border-2 px-3.5 py-2.5 text-sm text-ink focus:bg-card focus:outline-none transition-colors ${
                confirmPassword.length > 0 && !isMatchValid
                  ? 'border-alert bg-alert/5'
                  : 'border-rule bg-paper/50 focus:border-signal'
              }`}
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
            className="w-full cursor-pointer rounded bg-ink py-3 text-xs font-bold uppercase tracking-wider text-paper shadow-[4px_4px_0px_0px_#2d3cff] hover:bg-signal hover:shadow-[4px_4px_0px_0px_#111111] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none transition-all active:translate-x-0.5 active:translate-y-0.5"
          >
            {isSubmitting ? 'Registering Account...' : 'Complete Registration →'}
          </button>
        </form>

        <div className="mt-8 flex items-center justify-between border-t-2 border-rule pt-4 text-xs text-muted">
          <span>Already registered with Hookd?</span>
          <Link
            to="/login"
            className="font-bold text-signal hover:text-ink hover:underline transition-colors"
          >
            Sign in &rarr;
          </Link>
        </div>
      </div>
    </div>
  )
}
