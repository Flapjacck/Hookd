import { Link } from 'react-router'
import { useAuth } from '../context/useAuth'
import Logo from './Logo'

export default function Header() {
  const { user } = useAuth()

  return (
    <header className="border-b-2 border-ink bg-paper">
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
            <Link
              to="/me"
              className="rounded border-2 border-ink bg-card px-3 py-1 text-xs font-mono font-bold text-ink shadow-[2px_2px_0px_0px_rgba(17,17,17,1)] hover:bg-signal hover:text-paper transition-colors"
            >
              <span className="text-muted mr-1 font-normal">YOU:</span>
              {user.displayName}
            </Link>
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
