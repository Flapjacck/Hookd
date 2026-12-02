import { Link } from 'react-router'
import type { Track } from '../api/tracks'

interface TrackCardProps {
  track: Track
}

export default function TrackCard({ track }: TrackCardProps) {
  const formattedDate = new Date(track.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <article className="group rounded-lg border-2 border-ink bg-card p-5 shadow-[4px_4px_0px_0px_rgba(17,17,17,1)] transition-transform hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Link
            to={`/tracks/${track.id}`}
            className="block font-serif text-2xl text-ink tracking-tight truncate group-hover:text-signal transition-colors"
          >
            {track.title}
          </Link>
          <p className="mt-1 text-xs text-muted font-sans">
            by{' '}
            <Link
              to={`/users/${track.owner.id}`}
              className="font-semibold text-ink hover:text-signal hover:underline"
            >
              {track.owner.displayName}
            </Link>
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <span className="rounded border border-ink bg-paper px-2 py-0.5 font-mono text-[11px] font-bold text-ink">
            &hearts; {track.likeCount}
          </span>
          <span className="rounded border border-ink bg-paper px-2 py-0.5 font-mono text-[11px] font-bold text-ink">
            {track.playCount} {track.playCount === 1 ? 'play' : 'plays'}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-rule pt-3 text-[11px] text-muted font-mono">
        <span>{formattedDate}</span>
        <Link
          to={`/tracks/${track.id}`}
          className="font-bold uppercase tracking-wider text-signal hover:underline"
        >
          Listen &rarr;
        </Link>
      </div>
    </article>
  )
}
