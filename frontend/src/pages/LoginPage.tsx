import { Link, useNavigate, useLocation } from 'react-router'
import { useAuth } from '../context/useAuth'

export default function LoginPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'

  if (user) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <span className="label text-signal">Already Authenticated</span>
        <h1 className="mt-2 text-3xl font-serif text-ink">You are already logged in</h1>
        <p className="mt-3 text-sm text-muted">
          Signed in as <strong>{user.displayName}</strong> ({user.email}).
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <button
            type="button"
            onClick={() => navigate(from, { replace: true })}
            className="rounded bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-signal transition-colors"
          >
            Continue to {from}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="rounded border border-rule bg-card p-8 shadow-sm">
        <span className="label text-muted">Authentication</span>
        <h1 className="mt-1 text-3xl font-serif text-ink">Log in to Hookd</h1>
        <p className="mt-2 text-sm text-muted">
          Access token resides in memory. Full interactive form will be delivered in Issue #25.
        </p>

        <div className="mt-6 rounded border border-rule bg-paper p-4 text-xs text-muted">
          <p className="font-semibold text-ink">Testing Session via CLI:</p>
          <pre className="mt-2 overflow-x-auto rounded bg-card p-2 text-xs">
{`curl -i -c cookies.txt \\
  -H 'content-type: application/json' \\
  -d '{"email":"admin@example.com","password":"changeme"}' \\
  http://localhost:8080/api/auth/login`}
          </pre>
          <p className="mt-2">
            Once logged in via cookie, refreshing this page will hydrate the user in <code>AuthContext</code>.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-rule pt-4 text-sm text-muted">
          <span>Don&apos;t have an account?</span>
          <Link to="/signup" className="font-semibold text-signal hover:underline">
            Sign up &rarr;
          </Link>
        </div>
      </div>
    </div>
  )
}
