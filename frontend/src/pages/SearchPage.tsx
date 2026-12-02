import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { Search, X } from 'lucide-react'
import { ApiError } from '../api/client'
import { searchTracks } from '../api/social'
import type { Track } from '../api/tracks'
import TrackCard from '../components/TrackCard'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = (searchParams.get('q') ?? '').trim()

  const [draft, setDraft] = useState(q)
  const [tracks, setTracks] = useState<Track[]>([])
  const [nextBefore, setNextBefore] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(q.length >= 2)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (q.length < 2) return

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

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = draft.trim()
    if (trimmed.length < 2) {
      setError('Enter at least 2 characters to search.')
      return
    }
    setError('')
    setIsLoading(true)
    setSearchParams({ q: trimmed })
  }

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
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 border-b border-rule pb-7">
          <h1 className="text-4xl sm:text-5xl font-serif tracking-[-0.02em] text-ink">
            {q ? `Results for “${q}”` : 'Search Catalog'}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Find tracks by title or creator display name.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-5 flex max-w-xl items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="search"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Try a title or artist name..."
                className="w-full rounded-full border border-rule bg-card py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-muted/80 focus:border-signal focus:outline-none"
              />
              {draft && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft('')
                    setSearchParams({})
                    setTracks([])
                    setError('')
                  }}
                  aria-label="Clear search"
                  className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-hook px-5 py-2.5 text-xs font-semibold text-paper hover:brightness-95 transition"
            >
              Search
            </button>
          </form>
        </div>

        {error && (
          <div
            className="mb-6 rounded-xl border border-alert/50 bg-alert/10 px-4 py-3 text-sm text-alert"
            role="alert"
          >
            {error}
          </div>
        )}

        {q.length < 2 ? (
          <div className="studio-panel p-12 text-center">
            <h2 className="text-2xl font-serif text-ink">Start exploring</h2>
            <p className="mt-2 text-sm text-muted">
              Enter at least 2 characters above to search across all tracks and creators.
            </p>
          </div>
        ) : isLoading ? (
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
            <h2 className="text-2xl font-serif text-ink">
              No tracks match &ldquo;{q}&rdquo;
            </h2>
            <p className="mt-2 text-sm text-muted">
              Try a shorter keyword or search for another creator.
            </p>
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
                  {isLoadingMore ? 'Loading more...' : 'Load more results'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
