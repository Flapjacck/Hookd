import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion } from 'motion/react'
import { Plus, Radio, Sparkles } from 'lucide-react'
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
    if (tab === activeTab) return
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
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header Bar */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-rule pb-7">
          <div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif tracking-[-0.02em] text-ink">
              {activeTab === 'following'
                ? 'From Creators You Follow'
                : 'Fresh Audio Hooks'}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted">
              {activeTab === 'following'
                ? 'Your studio stream of recent uploads from accounts you follow.'
                : 'Stream, scrub, and collect short-form audio hooks uploaded across Hookd.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user && (
              <div className="inline-flex rounded-full border border-rule bg-card p-1">
                {(['recent', 'following'] as const).map((tab) => {
                  const selected = activeTab === tab
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => handleTabChange(tab)}
                      className={`relative cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
                        selected ? 'text-paper' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="home-feed-tab"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-full bg-hook"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        {tab === 'recent' ? (
                          <Sparkles className="h-3.5 w-3.5" />
                        ) : (
                          <Radio className="h-3.5 w-3.5" />
                        )}
                        {tab}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            <Link
              to="/upload"
              className="inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-2 text-xs font-semibold text-ink shadow-[0_8px_24px_-6px_rgba(45,60,255,0.55)] hover:brightness-110 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Upload track
            </Link>
          </div>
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
            <h2 className="text-3xl font-serif text-ink">
              {activeTab === 'following'
                ? 'Your following feed is quiet'
                : 'No tracks uploaded yet'}
            </h2>
            <p className="mt-2 text-sm text-muted max-w-md mx-auto">
              {activeTab === 'following'
                ? 'Follow creators from the Recent stream to build your personal mastering feed.'
                : 'Be the first creator to publish an audio hook.'}
            </p>
            <div className="mt-6">
              {activeTab === 'following' ? (
                <button
                  type="button"
                  onClick={() => handleTabChange('recent')}
                  className="cursor-pointer inline-flex items-center rounded-full bg-hook px-5 py-2.5 text-xs font-semibold text-paper hover:brightness-95 transition"
                >
                  Browse recent tracks
                </button>
              ) : (
                <Link
                  to="/upload"
                  className="inline-flex items-center rounded-full bg-hook px-5 py-2.5 text-xs font-semibold text-paper hover:brightness-95 transition"
                >
                  Upload your first track
                </Link>
              )}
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
                  {isLoadingMore ? 'Loading more...' : 'Load more tracks'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
