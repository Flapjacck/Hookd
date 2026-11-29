import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-20 text-center">
      <span className="label text-alert">404 Error</span>
      <h1 className="mt-2 text-5xl font-serif text-ink">Page Not Found</h1>
      <p className="mt-4 text-sm text-muted">
        The page you requested does not exist or has been moved.
      </p>
      <div className="mt-8">
        <Link
          to="/"
          className="rounded bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-signal transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  )
}
