import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ApiError } from '../api/client'
import { searchTracks } from '../api/social'
import type { Track } from '../api/tracks'
import TrackCard from '../components/TrackCard'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const q = (searchParams.get('q') ?? '').trim()

  const [tracks, setTracks] = useState<Track[]>([])
  const [nextBefore, setNextBefore] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(q.length >= 2)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (q.length < 2) {
      return
    }

    let cancelled = false

    searchTracks(q, { limit: 20 })
      .then((page) => {
        if (cancelled) return
        setTracks(page.tracks)
        setNextBefore(page.nextBefore)
        setError('')
      })
      .catch((err) => {
        if (cancelled) return
        setError(
          err instanceof ApiError
            ? err.message
            : 'Unable to search tracks. Please try again.'
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [q])

  async function handleLoadMore() {
    if (!nextBefore || isLoadingMore || q.length < 2) return
    setIsLoadingMore(true)
    setError('')

    try {
      const page = await searchTracks(q, { limit: 20, before: nextBefore })
      setTracks((prev) => [...prev, ...page.tracks])
      setNextBefore(page.nextBefore)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to load more results.'
      )
    } finally {
      setIsLoadingMore(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 border-b-2 border-ink pb-6">
          <span className="label hook-mark text-[10px]">SEARCH</span>
          <h1 className="mt-2 text-4xl md:text-5xl font-serif tracking-tight text-ink">
            {q ? `Results for “${q}”` : 'Search Tracks'}
          </h1>
          <p className="mt-2 text-sm text-muted font-sans">
            Matches track titles and creator display names.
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

        {q.length < 2 ? (
          <div className="rounded-xl border-2 border-ink bg-card p-10 text-center shadow-[8px_8px_0px_0px_rgba(17,17,17,1)]">
            <p className="text-sm text-muted">
              Enter at least 2 characters in the search box to find tracks.
            </p>
          </div>
        ) : isLoading ? (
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
            <h2 className="text-2xl font-serif text-ink">
              No tracks match &ldquo;{q}&rdquo;
            </h2>
            <p className="mt-2 text-sm text-muted">
              Try a different keyword or creator name.
            </p>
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
