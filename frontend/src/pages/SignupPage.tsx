import { Link } from 'react-router'
import { useAuth } from '../context/useAuth'

export default function SignupPage() {
  const { user } = useAuth()

  if (user) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <span className="label text-signal">Already Authenticated</span>
        <h1 className="mt-2 text-3xl font-serif text-ink">You already have an active session</h1>
        <p className="mt-3 text-sm text-muted">
          Signed in as <strong>{user.displayName}</strong>.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            to="/me"
            className="rounded bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-signal transition-colors"
          >
            View Your Profile
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="rounded border border-rule bg-card p-8 shadow-sm">
        <span className="label text-muted">Register</span>
        <h1 className="mt-1 text-3xl font-serif text-ink">Join Hookd</h1>
        <p className="mt-2 text-sm text-muted">
          Create an account to share hooks and follow creators. Full interactive registration form will be connected in Issue #25.
        </p>

        <div className="mt-6 rounded border border-rule bg-paper p-4 text-xs text-muted">
          <p className="font-semibold text-ink">Sign Up via API / cURL:</p>
          <pre className="mt-2 overflow-x-auto rounded bg-card p-2 text-xs">
{`curl -i -c cookies.txt \\
  -H 'content-type: application/json' \\
  -d '{"email":"you@example.com","password":"password123","displayName":"You"}' \\
  http://localhost:8080/api/auth/signup`}
          </pre>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-rule pt-4 text-sm text-muted">
          <span>Already registered?</span>
          <Link to="/login" className="font-semibold text-signal hover:underline">
            Log in &rarr;
          </Link>
        </div>
      </div>
    </div>
  )
}
