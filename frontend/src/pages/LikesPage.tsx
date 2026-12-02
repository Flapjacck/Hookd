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
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 border-b border-rule pb-7">
          <h1 className="text-4xl sm:text-5xl font-serif tracking-[-0.02em] text-ink">
            Liked Tracks
          </h1>
          <p className="mt-2 text-sm text-muted">
            Audio hooks you&apos;ve saved to your personal crate.
          </p>
        </div>

        {error && (
          <div
            className="mb-6 rounded-xl border border-alert/50 bg-alert/10 px-4 py-3 text-sm text-alert"
            role="alert"
          >
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl border border-rule bg-card/70 p-5 animate-pulse"
              />
            ))}
          </div>
        ) : tracks.length === 0 ? (
          <div className="studio-panel p-12 text-center">
            <h2 className="text-3xl font-serif text-ink">No liked tracks yet</h2>
            <p className="mt-2 text-sm text-muted">
              Hit the heart on any hook to save it here for quick listening.
            </p>
            <div className="mt-6">
              <Link
                to="/"
                className="inline-flex items-center rounded-full bg-hook px-5 py-2.5 text-xs font-semibold text-paper hover:brightness-95 transition"
              >
                Explore tracks
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-2">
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
                  className="cursor-pointer rounded-full border border-rule bg-card px-6 py-2.5 text-xs font-medium text-ink hover:border-hook/60 hover:text-hook transition-colors disabled:opacity-50"
                >
                  {isLoadingMore ? 'Loading more...' : 'Load more liked tracks'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
