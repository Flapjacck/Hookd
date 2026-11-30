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
  const [showPassword, setShowPassword] = useState(false)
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
            className="inline-block rounded-md bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_#2d3cff] hover:bg-signal transition-all"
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
    <div className="relative min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)] transition-all">
        {/* Animated Soundwave Masthead Header */}
        <div className="border-b-2 border-ink pb-5 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="flex items-end gap-1 h-7 text-signal" aria-hidden>
              <div className="w-1 bg-signal rounded-full wave-bar-1" />
              <div className="w-1 bg-signal rounded-full wave-bar-2" />
              <div className="w-1 bg-signal rounded-full wave-bar-3" />
            </div>
            <Logo className="h-9 w-9 text-ink transition-transform hover:scale-110 duration-200" />
            <div className="flex items-end gap-1 h-7 text-signal" aria-hidden>
              <div className="w-1 bg-signal rounded-full wave-bar-4" />
              <div className="w-1 bg-signal rounded-full wave-bar-5" />
              <div className="w-1 bg-signal rounded-full wave-bar-6" />
            </div>
          </div>
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-signal opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-signal" />
            </span>
            <span className="label hook-mark text-[10px] tracking-wider">
              REGISTRATION DESK
            </span>
          </div>
          <h1 className="mt-2 text-4xl font-serif text-ink tracking-tight">
            Claim Your Handle
          </h1>
          <p className="mt-1 text-xs text-muted font-sans">
            Stream, discover, and upload short-form hooks.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="my-5 rounded border-l-4 border-alert bg-alert/10 p-3.5 text-xs text-ink font-medium"
          >
            <strong className="text-alert uppercase tracking-wider block mb-0.5">
              Notice
            </strong>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
              className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all"
              placeholder="e.g. Thelonious Monk"
            />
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
              className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all"
              placeholder="you@domain.com"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="signup-password" className="label text-ink">
                Create Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-[11px] font-mono text-muted hover:text-signal transition-colors"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all"
            />
          </div>

          <div>
            <label htmlFor="signup-confirm" className="block label text-ink mb-1.5">
              Confirm Password
            </label>
            <input
              id="signup-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`w-full rounded-md border-2 px-3.5 py-2.5 text-sm text-ink focus:bg-card focus:outline-none transition-all ${
                confirmPassword.length > 0 && !isMatchValid
                  ? 'border-alert bg-alert/5 focus:border-alert'
                  : 'border-rule bg-paper/50 focus:border-signal focus:shadow-[3px_3px_0px_0px_#2d3cff]'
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
            className="w-full cursor-pointer rounded-md bg-ink py-3 text-xs font-bold uppercase tracking-wider text-paper shadow-[4px_4px_0px_0px_#2d3cff] hover:bg-signal hover:shadow-[5px_5px_0px_0px_#111111] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_0px_#111111] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 transition-all"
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
