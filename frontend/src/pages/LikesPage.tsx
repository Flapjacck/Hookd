import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { listLikedTracks } from '../api/social'
import type { Track } from '../api/tracks'
import TrackCard from '../components/TrackCard'

export default function LikesPage() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [nextBefore, setNextBefore] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    listLikedTracks({ limit: 20 })
      .then((page) => {
        if (cancelled) return
        setTracks(page.tracks)
        setNextBefore(page.nextBefore)
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load liked tracks.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleLoadMore() {
    if (!nextBefore || isLoadingMore) return
    setIsLoadingMore(true)
    setError('')

    try {
      const page = await listLikedTracks({ limit: 20, before: nextBefore })
      setTracks((prev) => [...prev, ...page.tracks])
      setNextBefore(page.nextBefore)
    } catch {
      setError('Unable to load more liked tracks.')
    } finally {
      setIsLoadingMore(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 border-b-2 border-ink pb-6">
          <span className="label hook-mark text-[10px]">YOUR COLLECTION</span>
          <h1 className="mt-2 text-4xl md:text-5xl font-serif tracking-tight text-ink">
            Liked Tracks
          </h1>
          <p className="mt-2 text-sm text-muted font-sans">
            Audio hooks you&apos;ve saved with a like.
          </p>
        </div>

        {error && (
          <div
            className="mb-6 rounded border-2 border-alert bg-alert/10 px-4 py-3 text-sm font-medium text-alert"
            role="alert"
          >
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 rounded-lg border-2 border-ink bg-card p-5 shadow-[4px_4px_0px_0px_rgba(17,17,17,1)] animate-pulse"
              />
            ))}
          </div>
        ) : tracks.length === 0 ? (
          <div className="rounded-xl border-2 border-ink bg-card p-10 text-center shadow-[8px_8px_0px_0px_rgba(17,17,17,1)]">
            <span className="label text-muted">Empty</span>
            <h2 className="mt-2 text-3xl font-serif text-ink">
              No liked tracks yet
            </h2>
            <p className="mt-2 text-sm text-muted">
              Explore the feed and like tracks to save them here.
            </p>
            <div className="mt-6">
              <Link
                to="/"
                className="inline-flex items-center rounded border-2 border-ink bg-signal px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_rgba(17,17,17,1)]"
              >
                Explore Tracks
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2">
              {tracks.map((track) => (
                <TrackCard key={track.id} track={track} />
              ))}
            </div>

            {nextBefore && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => void handleLoadMore()}
                  disabled={isLoadingMore}
                  className="cursor-pointer rounded border-2 border-ink bg-paper px-6 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0px_0px_rgba(17,17,17,1)] hover:bg-signal hover:text-paper disabled:opacity-50"
                >
                  {isLoadingMore ? 'Loading...' : 'Load more'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
