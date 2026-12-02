import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg studio-panel p-10 text-center">
        <h1 className="text-5xl font-serif text-ink">Page not found</h1>
        <p className="mt-3 text-sm text-muted">
          The page you requested does not exist or has been moved.
        </p>
        <div className="mt-7">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-hook px-5 py-2.5 text-xs font-semibold text-paper hover:brightness-95 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return home
          </Link>
        </div>
      </div>
    </div>
  )
}
