import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
import Logo from './Logo'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 group">
          <Logo className="h-7 w-7 text-ink group-hover:text-signal transition-colors" />
          <span className="font-serif text-2xl font-bold tracking-tight text-ink">
            HOOKD
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className="text-sm font-medium text-ink hover:text-signal transition-colors"
          >
            Home
          </Link>
          <Link
            to="/upload"
            className="text-sm font-medium text-ink hover:text-signal transition-colors"
          >
            Upload
          </Link>
          <Link
            to="/theme"
            className="text-sm font-medium text-muted hover:text-ink transition-colors"
          >
            Palette
          </Link>

          <div className="h-4 w-px bg-rule" aria-hidden="true" />

          {user ? (
            <div className="flex items-center gap-4">
              <Link
                to="/me"
                className="text-sm font-medium text-ink hover:underline"
              >
                <span className="label text-muted mr-1">You:</span>
                {user.displayName}
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="cursor-pointer rounded border border-rule bg-card px-3 py-1 text-xs font-semibold uppercase tracking-wider text-ink hover:border-ink transition-colors"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-sm font-medium text-ink hover:text-signal transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded bg-ink px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-signal transition-colors"
              >
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  )
}
