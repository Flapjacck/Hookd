import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight, Heart, Pause, Play, Radio, Users } from 'lucide-react'
import { apiFetch } from '../api/client'
import { listLikedTracks } from '../api/social'
import type { Track } from '../api/tracks'
import { usePlayer } from '../context/usePlayer'

interface ProfileStats {
  followerCount: number
  followingCount: number
  trackCount: number
}

interface MeActivitySummaryProps {
  userId: string
}

export default function MeActivitySummary({ userId }: MeActivitySummaryProps) {
  const { currentTrack, isPlaying, playTrack } = usePlayer()
  const [stats, setStats] = useState<ProfileStats | null>(null)
  const [likedTracks, setLikedTracks] = useState<Track[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    Promise.all([
      apiFetch<ProfileStats>(`/api/users/${userId}`),
      listLikedTracks({ limit: 4 }),
    ])
      .then(([profileStats, likesPage]) => {
        if (cancelled) return
        setStats(profileStats)
        setLikedTracks(likesPage.tracks)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Follow & Creator Telemetry */}
      <div className="studio-panel p-6">
        <div className="flex items-center justify-between border-b border-rule pb-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-hook" />
            <h2 className="text-2xl font-serif text-ink">Follow & Reach</h2>
          </div>
          <Link
            to="/?tab=following"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-hook transition-colors"
          >
            <Radio className="h-3.5 w-3.5" />
            Following feed
          </Link>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-paper/70 border border-rule/70 p-3.5">
            <dt className="text-xs text-muted">Followers</dt>
            <dd className="mt-1 text-2xl font-serif text-ink tabular">
              {isLoading ? '—' : (stats?.followerCount ?? 0)}
            </dd>
          </div>
          <div className="rounded-xl bg-paper/70 border border-rule/70 p-3.5">
            <dt className="text-xs text-muted">Following</dt>
            <dd className="mt-1 text-2xl font-serif text-ink tabular">
              {isLoading ? '—' : (stats?.followingCount ?? 0)}
            </dd>
          </div>
          <div className="rounded-xl bg-paper/70 border border-rule/70 p-3.5">
            <dt className="text-xs text-muted">Tracks</dt>
            <dd className="mt-1 text-2xl font-serif text-ink tabular">
              {isLoading ? '—' : (stats?.trackCount ?? 0)}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between text-xs text-muted">
          <span>Manage how others discover your studio</span>
          <Link
            to={`/users/${userId}`}
            className="inline-flex items-center gap-1 font-medium text-ink hover:text-hook transition-colors"
          >
            Public profile
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Recently Liked Tracks */}
      <div className="studio-panel p-6">
        <div className="flex items-center justify-between border-b border-rule pb-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-alert" />
            <h2 className="text-2xl font-serif text-ink">Liked Tracks</h2>
          </div>
          <Link
            to="/likes"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-hook transition-colors"
          >
            View all
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-4 space-y-2.5">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-12 rounded-xl bg-surface/60 animate-pulse"
              />
            ))}
          </div>
        ) : likedTracks.length === 0 ? (
          <p className="mt-5 text-sm text-muted">
            You haven&apos;t liked any tracks yet. Explore the feed to save hooks here.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {likedTracks.map((track) => {
              const active = currentTrack?.id === track.id && isPlaying
              return (
                <li
                  key={track.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-rule/70 bg-paper/60 px-3 py-2 hover:border-ink/30 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => playTrack(track)}
                      aria-label={active ? `Pause ${track.title}` : `Play ${track.title}`}
                      className={`cursor-pointer flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                        active
                          ? 'bg-hook text-paper'
                          : 'bg-surface text-ink hover:bg-signal'
                      }`}
                    >
                      {active ? (
                        <Pause className="h-3 w-3 fill-current" />
                      ) : (
                        <Play className="h-3 w-3 fill-current translate-x-0.5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <Link
                        to={`/tracks/${track.id}`}
                        className="block truncate text-sm font-medium text-ink hover:text-hook"
                      >
                        {track.title}
                      </Link>
                      <span className="block truncate text-[11px] text-muted">
                        {track.owner.displayName}
                      </span>
                    </div>
                  </div>
                  <span className="tabular font-mono text-[11px] text-muted shrink-0">
                    {track.playCount} plays
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
