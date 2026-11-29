import { useAuth } from '../context/useAuth'

export default function MePage() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8 border-b border-rule pb-4">
        <span className="label text-muted">Protected Route</span>
        <h1 className="mt-1 text-4xl font-serif text-ink">Account &amp; Profile</h1>
        <p className="mt-2 text-sm text-muted">
          Your private profile details. Editing displayName, bio, and password will be delivered in Issue #20.
        </p>
      </div>

      <div className="rounded border border-rule bg-card p-6 shadow-sm">
        <div className="flex items-start justify-between border-b border-rule pb-6">
          <div>
            <h2 className="text-2xl font-serif text-ink">{user.displayName}</h2>
            <p className="text-sm text-muted">{user.email}</p>
          </div>
          <span className="hook-mark font-mono text-xs uppercase tracking-wider">
            {user.role}
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
          <div>
            <dt className="label text-muted">User ID</dt>
            <dd className="mt-1 font-mono text-xs text-ink break-all">{user.id}</dd>
          </div>
          <div>
            <dt className="label text-muted">Member Since</dt>
            <dd className="mt-1 text-ink">{new Date(user.createdAt).toLocaleDateString()}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="label text-muted">Bio</dt>
            <dd className="mt-1 text-ink italic">
              {user.bio || 'No bio provided yet.'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
