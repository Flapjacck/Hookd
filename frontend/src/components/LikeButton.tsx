import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import { getLikeStatus, likeTrack, unlikeTrack } from '../api/social'
import { useAuth } from '../context/useAuth'

interface LikeButtonProps {
  trackId: string
  likeCount: number
  onLikeCountChange: (count: number) => void
}

export default function LikeButton({
  trackId,
  likeCount,
  onLikeCountChange,
}: LikeButtonProps) {
  const { user } = useAuth()
  const [liked, setLiked] = useState(false)
  const [isLoading, setIsLoading] = useState(Boolean(user))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return

    let cancelled = false

    getLikeStatus(trackId)
      .then((data) => {
        if (!cancelled) setLiked(data.liked)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load like status.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [user, trackId])

  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 rounded border-2 border-ink bg-paper px-3 py-1.5 font-mono text-xs font-bold text-ink shadow-[2px_2px_0px_0px_rgba(17,17,17,1)] hover:bg-signal hover:text-paper transition-colors"
      >
        <span>&hearts;</span>
        <span>{likeCount}</span>
      </Link>
    )
  }

  async function handleToggle() {
    if (isSubmitting || isLoading) return
    setIsSubmitting(true)
    setError('')

    try {
      const res = liked
        ? await unlikeTrack(trackId)
        : await likeTrack(trackId)
      setLiked(res.liked)
      onLikeCountChange(res.likeCount)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to update like.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void handleToggle()}
        disabled={isLoading || isSubmitting}
        className={`cursor-pointer inline-flex items-center gap-1.5 rounded border-2 border-ink px-3 py-1.5 font-mono text-xs font-bold shadow-[2px_2px_0px_0px_rgba(17,17,17,1)] transition-colors disabled:opacity-50 ${
          liked
            ? 'bg-signal text-paper'
            : 'bg-paper text-ink hover:bg-signal/15'
        }`}
      >
        <span>&hearts;</span>
        <span>{likeCount}</span>
      </button>
      {error && (
        <p className="text-[11px] font-medium text-alert" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
