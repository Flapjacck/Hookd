import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  Calendar,
  Download,
  HardDrive,
  Headphones,
  Pause,
  Play,
} from 'lucide-react'
import { ApiError } from '../api/client'
import { getTrack, getTrackDownloadUrl, type Track } from '../api/tracks'
import { useAuth } from '../context/useAuth'
import { usePlayer } from '../context/usePlayer'
import LikeButton from '../components/LikeButton'
import SoundWave from '../components/SoundWave'
import TrackOwnerActions from '../components/TrackOwnerActions'

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s < 10 ? '0' : ''}${s}`
}

export default function TrackPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    playCounts,
    playTrack,
    seek,
  } = usePlayer()

  const [track, setTrack] = useState<Track | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(id))
  const [notFound, setNotFound] = useState(!id)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return

    let cancelled = false

    getTrack(id)
      .then((data) => {
        if (!cancelled) setTrack(data)
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
          setNotFound(true)
        } else {
          setError('Unable to load track. Please try again.')
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
        <div className="mx-auto max-w-4xl studio-panel p-8 animate-pulse">
          <div className="h-10 w-72 rounded bg-surface mb-4" />
          <div className="h-24 w-full rounded-xl bg-surface" />
        </div>
      </div>
    )
  }

  if (notFound || !track) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
        <div className="mx-auto max-w-2xl studio-panel p-10">
          <h1 className="text-4xl font-serif text-ink">
            {error || 'Track not found'}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {error
              ? 'There was a problem loading this track.'
              : 'This track does not exist or may have been deleted.'}
          </p>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-rule bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-hook/60 hover:text-hook transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const isOwner = user?.id === track.owner.id
  const isActive = currentTrack?.id === track.id
  const isThisPlaying = isActive && isPlaying
  const displayPlayCount = playCounts[track.id] ?? track.playCount
  const progress = isActive && duration > 0 ? currentTime / duration : 0

  return (
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-4xl studio-panel p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 border-b border-rule pb-6">
          <div>
            <h1 className="text-4xl sm:text-5xl font-serif text-ink tracking-[-0.02em]">
              {track.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
              <span>
                by{' '}
                <Link
                  to={`/users/${track.owner.id}`}
                  className="font-medium text-ink hover:text-hook hover:underline underline-offset-4"
                >
                  {track.owner.displayName}
                </Link>
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(track.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <span className="inline-flex items-center gap-1 tabular">
                <Headphones className="h-3.5 w-3.5" />
                {displayPlayCount} {displayPlayCount === 1 ? 'play' : 'plays'}
              </span>
              <span className="inline-flex items-center gap-1 tabular">
                <HardDrive className="h-3.5 w-3.5" />
                {formatBytes(track.sizeBytes)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start">
            <LikeButton
              trackId={track.id}
              likeCount={track.likeCount}
              onLikeCountChange={(count) =>
                setTrack((prev) =>
                  prev ? { ...prev, likeCount: count } : prev
                )
              }
            />
            <a
              href={getTrackDownloadUrl(track.id)}
              download
              className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface px-4 py-1.5 text-xs font-medium text-ink hover:border-hook/60 hover:text-hook transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </a>
          </div>
        </div>

        {/* Studio Mastering Deck */}
        <div className="mt-6 rounded-2xl border border-rule bg-paper/80 p-5 space-y-4">
          <div className="flex items-center gap-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => playTrack(track)}
              aria-label={isThisPlaying ? 'Pause track' : 'Play track'}
              className={`cursor-pointer flex h-14 w-14 shrink-0 items-center justify-center rounded-full transition ${
                isThisPlaying
                  ? 'bg-hook text-paper shadow-[0_10px_28px_-6px_rgba(228,255,58,0.5)]'
                  : 'bg-signal text-ink shadow-[0_10px_28px_-6px_rgba(45,60,255,0.55)] hover:brightness-110'
              }`}
            >
              {isThisPlaying ? (
                <Pause className="h-6 w-6 fill-current" />
              ) : (
                <Play className="h-6 w-6 fill-current translate-x-0.5" />
              )}
            </motion.button>

            <div className="flex-1 min-w-0">
              <SoundWave
                live={isActive}
                playing={isThisPlaying}
                bars={56}
                height={52}
                progress={progress}
                seed={track.id}
                onSeek={(ratio) => {
                  if (isActive && duration > 0) {
                    seek(ratio * duration)
                  } else {
                    playTrack(track)
                  }
                }}
              />
              <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-muted tabular">
                <span>{isActive ? formatTime(currentTime) : '0:00'}</span>
                <span>{isActive ? formatTime(duration) : track.contentType}</span>
              </div>
            </div>
          </div>
        </div>

        {track.description && (
          <div className="mt-6">
            <h2 className="text-lg font-serif text-ink mb-1.5">Liner Notes</h2>
            <p className="text-sm text-ink/85 leading-relaxed whitespace-pre-line max-w-[68ch]">
              {track.description}
            </p>
          </div>
        )}

        {isOwner && <TrackOwnerActions track={track} onUpdated={setTrack} />}
      </div>
    </div>
  )
}
