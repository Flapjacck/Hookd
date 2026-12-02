import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/client'
import {
  getTrack,
  getTrackDownloadUrl,
  getTrackStreamUrl,
  recordPlay,
  type Track,
} from '../api/tracks'
import { useAuth } from '../context/useAuth'
import LikeButton from '../components/LikeButton'
import SoundWave from '../components/SoundWave'
import TrackOwnerActions from '../components/TrackOwnerActions'

export default function TrackPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [track, setTrack] = useState<Track | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(id))
  const [notFound, setNotFound] = useState(!id)
  const [error, setError] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const hasRecordedPlay = useRef(false)

  useEffect(() => {
    if (!id) return

    let cancelled = false
    hasRecordedPlay.current = false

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

  function handleFirstPlay() {
    setIsPlaying(true)
    if (!track || hasRecordedPlay.current) return
    hasRecordedPlay.current = true
    recordPlay(track.id)
      .then((res) => {
        setTrack((prev) =>
          prev ? { ...prev, playCount: res.playCount } : prev
        )
      })
      .catch(() => {
        // Non-blocking: playback continues even if play count fails.
      })
  }

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
        <div className="mx-auto max-w-3xl rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)] animate-pulse">
          <div className="h-6 w-28 rounded bg-rule/50 mb-4" />
          <div className="h-10 w-72 rounded bg-rule/50 mb-4" />
          <div className="h-12 w-full rounded bg-rule/50" />
        </div>
      </div>
    )
  }

  if (notFound || !track) {
    return (
      <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
        <div className="mx-auto max-w-2xl rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)]">
          <span className="label text-alert">404 — Not Found</span>
          <h1 className="mt-2 text-4xl font-serif text-ink">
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
              className="inline-flex items-center rounded border-2 border-ink bg-paper px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] hover:bg-signal hover:text-paper transition-colors"
            >
              &larr; Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const isOwner = user?.id === track.owner.id

  return (
    <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
      <div className="mx-auto max-w-3xl rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)]">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-ink pb-6">
          <div>
            <span className="label hook-mark text-[10px]">AUDIO TRACK</span>
            <h1 className="mt-2 text-4xl font-serif text-ink tracking-tight">
              {track.title}
            </h1>
            <p className="mt-1 text-sm text-muted">
              Uploaded by{' '}
              <Link
                to={`/users/${track.owner.id}`}
                className="font-semibold text-ink hover:text-signal hover:underline"
              >
                {track.owner.displayName}
              </Link>{' '}
              &bull;{' '}
              {new Date(track.createdAt).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start">
            <LikeButton
              trackId={track.id}
              likeCount={track.likeCount}
              onLikeCountChange={(count) =>
                setTrack((prev) =>
                  prev ? { ...prev, likeCount: count } : prev
                )
              }
            />
            <span className="rounded border-2 border-ink bg-paper px-3 py-1 font-mono text-xs font-bold text-ink">
              {track.playCount} {track.playCount === 1 ? 'play' : 'plays'}
            </span>
            <a
              href={getTrackDownloadUrl(track.id)}
              download
              className="inline-flex items-center rounded border-2 border-ink bg-signal px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] transition-transform hover:-translate-y-0.5"
            >
              Download
            </a>
          </div>
        </div>

        <div className="mt-6 rounded-lg border-2 border-ink bg-paper p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="label text-muted text-[10px]">
              {isPlaying ? 'NOW PLAYING' : 'READY TO STREAM'}
            </span>
            <SoundWave playing={isPlaying} bars={24} />
          </div>
          <audio
            controls
            preload="metadata"
            src={getTrackStreamUrl(track.id)}
            onPlay={handleFirstPlay}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            className="w-full"
          />
        </div>

        {track.description && (
          <div className="mt-6">
            <h2 className="label text-muted mb-2">Notes</h2>
            <p className="text-sm text-ink leading-relaxed whitespace-pre-line">
              {track.description}
            </p>
          </div>
        )}

        {isOwner && (
          <TrackOwnerActions track={track} onUpdated={setTrack} />
        )}
      </div>
    </div>
  )
}
