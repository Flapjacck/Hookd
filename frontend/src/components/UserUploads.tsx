import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { listUserTracks, type Track } from '../api/tracks'
import TrackCard from './TrackCard'

interface UserUploadsProps {
  userId: string
  isOwnProfile: boolean
}

export default function UserUploads({
  userId,
  isOwnProfile,
}: UserUploadsProps) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [nextBefore, setNextBefore] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    listUserTracks(userId, { limit: 20 })
      .then((page) => {
        if (cancelled) return
        setTracks(page.tracks)
        setNextBefore(page.nextBefore)
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load uploads.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  async function handleLoadMore() {
    if (!nextBefore || isLoadingMore) return
    setIsLoadingMore(true)
    setError('')

    try {
      const page = await listUserTracks(userId, {
        limit: 20,
        before: nextBefore,
      })
      setTracks((prev) => [...prev, ...page.tracks])
      setNextBefore(page.nextBefore)
    } catch {
      setError('Unable to load more uploads.')
    } finally {
      setIsLoadingMore(false)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between border-b-2 border-ink pb-3">
        <h2 className="text-2xl font-serif text-ink">Uploads</h2>
        {isOwnProfile && (
          <Link
            to="/upload"
            className="text-xs font-mono font-bold uppercase tracking-wider text-signal hover:underline"
          >
            + Upload Track
          </Link>
        )}
      </div>

      {error && (
        <div
          className="rounded border-2 border-alert bg-alert/10 px-4 py-2.5 text-xs font-medium text-alert"
          role="alert"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-28 rounded-lg border-2 border-ink bg-card p-5 animate-pulse"
            />
          ))}
        </div>
      ) : tracks.length === 0 ? (
        <div className="rounded-xl border-2 border-ink bg-card p-8 text-center shadow-[4px_4px_0px_0px_rgba(17,17,17,1)]">
          <p className="text-sm text-muted">No uploads yet.</p>
          {isOwnProfile && (
            <Link
              to="/upload"
              className="mt-4 inline-flex items-center rounded border-2 border-ink bg-signal px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_rgba(17,17,17,1)]"
            >
              Upload your first track
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {tracks.map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>

          {nextBefore && (
            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={() => void handleLoadMore()}
                disabled={isLoadingMore}
                className="cursor-pointer rounded border-2 border-ink bg-paper px-5 py-2 text-xs font-mono font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] hover:bg-signal hover:text-paper disabled:opacity-50"
              >
                {isLoadingMore ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
