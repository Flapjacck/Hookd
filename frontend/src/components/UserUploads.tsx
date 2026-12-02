import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Plus } from 'lucide-react'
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
    <section className="space-y-5">
      <div className="flex items-center justify-between border-b border-rule pb-3.5">
        <h2 className="text-3xl font-serif text-ink">Uploads</h2>
        {isOwnProfile && (
          <Link
            to="/upload"
            className="inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-1.5 text-xs font-semibold text-ink hover:brightness-110 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Upload track
          </Link>
        )}
      </div>

      {error && (
        <div
          className="rounded-xl border border-alert/50 bg-alert/10 px-4 py-2.5 text-xs text-alert"
          role="alert"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-44 rounded-2xl border border-rule bg-card/70 p-5 animate-pulse"
            />
          ))}
        </div>
      ) : tracks.length === 0 ? (
        <div className="studio-panel p-10 text-center">
          <p className="text-sm text-muted">No uploads yet.</p>
          {isOwnProfile && (
            <Link
              to="/upload"
              className="mt-4 inline-flex items-center rounded-full bg-hook px-5 py-2 text-xs font-semibold text-paper hover:brightness-95 transition"
            >
              Upload your first track
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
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
                className="cursor-pointer rounded-full border border-rule bg-card px-5 py-2 text-xs font-medium text-ink hover:border-hook/60 hover:text-hook transition-colors disabled:opacity-50"
              >
                {isLoadingMore ? 'Loading more...' : 'Load more uploads'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
