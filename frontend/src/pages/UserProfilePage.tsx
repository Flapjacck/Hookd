import { useParams, Link } from 'react-router'

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>()

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8 border-b border-rule pb-4">
        <span className="label text-muted">Public Creator</span>
        <h1 className="mt-1 text-4xl font-serif text-ink">Creator Profile</h1>
        <p className="mt-2 text-sm text-muted">
          Public creator profiles and audio tracks will be fully integrated in Issue #26 and #46.
        </p>
      </div>

      <div className="rounded border border-rule bg-card p-6 shadow-sm">
        <span className="label text-muted">Identifier</span>
        <p className="mt-2 font-mono text-sm text-ink break-all">ID: {id}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="text-sm font-semibold text-signal hover:underline"
          >
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
