import { Link } from 'react-router'
import { useAuth } from '../context/useAuth'

export default function HomePage() {
  const { user } = useAuth()

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="mb-12 border-b border-rule pb-8">
        <span className="label text-muted">Issue #19 Scaffold</span>
        <h1 className="mt-2 text-5xl md:text-6xl font-serif tracking-tight text-ink">
          The Audio Platform for Short-Form Hooks.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted font-sans">
          Welcome to Hookd. Upload, stream, like, and share audio hooks.
          Session authentication, in-memory tokens, and client routing are active.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded border border-rule bg-card p-6 shadow-sm">
          <span className="label text-signal">Auth Status</span>
          <h2 className="mt-2 text-2xl font-serif text-ink">Session State</h2>
          <p className="mt-2 text-sm text-muted">
            {user ? (
              <>
                Logged in as <strong className="text-ink">{user.displayName}</strong> ({user.email}). Role:{' '}
                <span className="hook-mark">{user.role}</span>
              </>
            ) : (
              'Currently logged out. Access tokens are kept in-memory; HttpOnly cookies handle session refresh.'
            )}
          </p>
          <div className="mt-4">
            {user ? (
              <Link
                to="/me"
                className="text-sm font-semibold text-signal hover:underline"
              >
                Go to /me profile &rarr;
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-sm font-semibold text-signal hover:underline"
              >
                Go to /login &rarr;
              </Link>
            )}
          </div>
        </div>

        <div className="rounded border border-rule bg-card p-6 shadow-sm">
          <span className="label text-muted">Routes</span>
          <h2 className="mt-2 text-2xl font-serif text-ink">Application Pages</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            <li>
              <Link to="/login" className="hover:text-ink">
                &bull; <code>/login</code> (Sign in)
              </Link>
            </li>
            <li>
              <Link to="/signup" className="hover:text-ink">
                &bull; <code>/signup</code> (Create account)
              </Link>
            </li>
            <li>
              <Link to="/me" className="hover:text-ink">
                &bull; <code>/me</code> (Requires auth)
              </Link>
            </li>
            <li>
              <Link to="/users/sample-creator" className="hover:text-ink">
                &bull; <code>/users/:id</code> (Public creator profile)
              </Link>
            </li>
          </ul>
        </div>

        <div className="rounded border border-rule bg-card p-6 shadow-sm">
          <span className="label text-muted">Design System</span>
          <h2 className="mt-2 text-2xl font-serif text-ink">Press Theme</h2>
          <p className="mt-2 text-sm text-muted">
            Styled with Instrument Serif, Inter Tight, Paper backgrounds, and Signal/Hook accents.
          </p>
          <div className="mt-4">
            <Link
              to="/theme"
              className="text-sm font-semibold text-signal hover:underline"
            >
              View Theme Palette &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
