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
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const from =
    (location.state as { from?: { pathname: string } })?.from?.pathname || '/'
  const notice = (location.state as { notice?: string })?.notice

  if (user) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <span className="label hook-mark">Active Session</span>
        <h1 className="mt-4 text-4xl font-serif text-ink">
          You are already signed in
        </h1>
        <p className="mt-3 text-sm text-muted font-sans">
          Signed in as <strong>{user.displayName}</strong> ({user.email}).
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={() => navigate(from, { replace: true })}
            className="cursor-pointer rounded-md bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_#2d3cff] hover:bg-signal transition-all"
          >
            Continue to {from === '/' ? 'Home Feed' : from} &rarr;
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
              AUTHENTICATION DESK
            </span>
          </div>
          <h1 className="mt-2 text-4xl font-serif text-ink tracking-tight">
            Sign In to Hookd
          </h1>
          <p className="mt-1 text-xs text-muted font-sans">
            Access your audio library, saved likes, and followed feeds.
          </p>
        </div>

        {notice && !error && (
          <div
            role="status"
            className="my-5 rounded border-l-4 border-signal bg-signal/10 p-3.5 text-xs text-ink font-medium"
          >
            <strong className="text-signal uppercase tracking-wider block mb-0.5">
              Notice
            </strong>
            {notice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="my-5 rounded border-l-4 border-alert bg-alert/10 p-3.5 text-xs text-ink font-medium"
          >
            <strong className="text-alert uppercase tracking-wider block mb-0.5">
              Access Denied
            </strong>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block label text-ink mb-1.5">
              Account Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all"
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="label text-ink">
                Password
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
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-md bg-ink py-3 text-xs font-bold uppercase tracking-wider text-paper shadow-[4px_4px_0px_0px_#2d3cff] hover:bg-signal hover:shadow-[5px_5px_0px_0px_#111111] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_0px_#111111] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 transition-all"
          >
            {isSubmitting ? 'Authenticating...' : 'Sign In to Hookd →'}
          </button>
        </form>

        <div className="mt-8 flex items-center justify-between border-t-2 border-rule pt-4 text-xs text-muted">
          <span>Don&apos;t have a creator account?</span>
          <Link
            to="/signup"
            className="font-bold text-signal hover:text-ink hover:underline transition-colors"
          >
            Register now &rarr;
          </Link>
        </div>
      </div>
    </div>
  )
}
