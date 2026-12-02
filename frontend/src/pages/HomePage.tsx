import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { listFollowingFeed } from '../api/social'
import { listTracks, type Track } from '../api/tracks'
import TrackCard from '../components/TrackCard'
import { useAuth } from '../context/useAuth'

export default function HomePage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab =
    user && searchParams.get('tab') === 'following' ? 'following' : 'recent'

  const [tracks, setTracks] = useState<Track[]>([])
  const [nextBefore, setNextBefore] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    const fetchPage =
      activeTab === 'following'
        ? listFollowingFeed({ limit: 20 })
        : listTracks({ limit: 20 })

    fetchPage
      .then((page) => {
        if (cancelled) return
        setTracks(page.tracks)
        setNextBefore(page.nextBefore)
        setError('')
      })
      .catch(() => {
        if (!cancelled) setError('Unable to load tracks. Please try again.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [activeTab])

  function handleTabChange(tab: 'recent' | 'following') {
    setIsLoading(true)
    if (tab === 'following') {
      setSearchParams({ tab: 'following' })
    } else {
      setSearchParams({})
    }
  }

  async function handleLoadMore() {
    if (!nextBefore || isLoadingMore) return
    setIsLoadingMore(true)
    setError('')

    try {
      const page =
        activeTab === 'following'
          ? await listFollowingFeed({ limit: 20, before: nextBefore })
          : await listTracks({ limit: 20, before: nextBefore })
      setTracks((prev) => [...prev, ...page.tracks])
      setNextBefore(page.nextBefore)
    } catch {
      setError('Unable to load more tracks. Please try again.')
    } finally {
      setIsLoadingMore(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-ink pb-6">
          <div>
            <span className="label hook-mark text-[10px]">
              {activeTab === 'following' ? 'FOLLOWING FEED' : 'RECENT UPLOADS'}
            </span>
            <h1 className="mt-2 text-4xl md:text-5xl font-serif tracking-tight text-ink">
              {activeTab === 'following' ? 'From Creators You Follow' : 'Fresh Audio Hooks'}
            </h1>
            <p className="mt-2 text-sm text-muted font-sans">
              {activeTab === 'following'
                ? 'Latest tracks from accounts you follow.'
                : 'The newest tracks uploaded by creators on Hookd.'}
            </p>
          </div>
          <Link
            to="/upload"
            className="inline-flex items-center justify-center rounded border-2 border-ink bg-signal px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] transition-transform hover:-translate-y-0.5 active:translate-y-0 self-start"
          >
            + Upload Track
          </Link>
        </div>

        {user && (
          <div className="mb-8 flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleTabChange('recent')}
              className={`cursor-pointer rounded border-2 border-ink px-4 py-1.5 text-xs font-mono font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(17,17,17,1)] transition-colors ${
                activeTab === 'recent'
                  ? 'bg-ink text-paper'
                  : 'bg-paper text-ink hover:bg-card'
              }`}
            >
              Recent
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('following')}
              className={`cursor-pointer rounded border-2 border-ink px-4 py-1.5 text-xs font-mono font-bold uppercase tracking-wider shadow-[2px_2px_0px_0px_rgba(17,17,17,1)] transition-colors ${
                activeTab === 'following'
                  ? 'bg-ink text-paper'
                  : 'bg-paper text-ink hover:bg-card'
              }`}
            >
              Following
            </button>
          </div>
        )}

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
            <span className="label text-muted">Empty Feed</span>
            <h2 className="mt-2 text-3xl font-serif text-ink">
              {activeTab === 'following' ? 'Nothing in your feed yet' : 'No tracks yet'}
            </h2>
            <p className="mt-2 text-sm text-muted">
              {activeTab === 'following'
                ? 'Follow a creator from the Recent tab to see their uploads here.'
                : 'Be the first to upload an audio hook to the feed.'}
            </p>
            <div className="mt-6">
              {activeTab === 'following' ? (
                <button
                  type="button"
                  onClick={() => handleTabChange('recent')}
                  className="cursor-pointer inline-flex items-center rounded border-2 border-ink bg-signal px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_rgba(17,17,17,1)]"
                >
                  Browse Recent Tracks
                </button>
              ) : (
                <Link
                  to="/upload"
                  className="inline-flex items-center rounded border-2 border-ink bg-signal px-5 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_rgba(17,17,17,1)]"
                >
                  Upload a Track
                </Link>
              )}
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
                  className="cursor-pointer rounded border-2 border-ink bg-paper px-6 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-ink shadow-[4px_4px_0px_0px_rgba(17,17,17,1)] transition-transform hover:-translate-y-0.5 hover:bg-signal hover:text-paper disabled:opacity-50"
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
