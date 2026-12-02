import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import { Heart } from 'lucide-react'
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
        className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface/60 px-3 py-1.5 text-xs font-medium text-muted hover:border-ink/40 hover:text-ink transition-colors tabular"
      >
        <Heart className="h-3.5 w-3.5" />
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
      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        onClick={() => void handleToggle()}
        disabled={isLoading || isSubmitting}
        aria-label={liked ? 'Unlike track' : 'Like track'}
        aria-pressed={liked}
        className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors tabular disabled:opacity-50 ${
          liked
            ? 'border-alert/60 bg-alert/15 text-alert'
            : 'border-rule bg-surface/60 text-muted hover:border-ink/40 hover:text-ink'
        }`}
      >
        <Heart
          className={`h-3.5 w-3.5 transition-transform ${
            liked ? 'fill-current scale-110' : ''
          }`}
        />
        <span>{likeCount}</span>
      </motion.button>
      {error && (
        <p className="text-[11px] font-medium text-alert" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
