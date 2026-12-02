import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'motion/react'
import { UserCheck, UserPlus } from 'lucide-react'
import { apiFetch, ApiError } from '../api/client'
import { useAuth } from '../context/useAuth'

interface FollowButtonProps {
  userId: string
  onFollowerCountChange: (count: number) => void
}

export default function FollowButton({
  userId,
  onFollowerCountChange,
}: FollowButtonProps) {
  const { user } = useAuth()
  const isOwnProfile = user?.id === userId

  const [following, setFollowing] = useState(false)
  const [isLoading, setIsLoading] = useState(Boolean(user && !isOwnProfile))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || isOwnProfile) return

    let cancelled = false

    apiFetch<{ following: boolean }>(`/api/users/${userId}/follow`)
      .then((data) => {
        if (!cancelled) setFollowing(data.following)
      })
      .catch(() => {
        if (!cancelled) setError('Could not load follow status.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [user, userId, isOwnProfile])

  if (isOwnProfile) return null

  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2 text-xs font-semibold text-ink shadow-[0_8px_24px_-6px_rgba(45,60,255,0.55)] hover:brightness-110 transition"
      >
        <UserPlus className="h-3.5 w-3.5" />
        Follow
      </Link>
    )
  }

  async function handleToggle() {
    if (isSubmitting || isLoading) return
    setIsSubmitting(true)
    setError('')

    try {
      const method = following ? 'DELETE' : 'PUT'
      const data = await apiFetch<{ following: boolean; followerCount: number }>(
        `/api/users/${userId}/follow`,
        { method }
      )
      setFollowing(data.following)
      onFollowerCountChange(data.followerCount)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to update follow status.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={() => void handleToggle()}
        disabled={isLoading || isSubmitting}
        className={`cursor-pointer inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition disabled:opacity-50 ${
          following
            ? 'border border-rule bg-surface text-ink hover:border-alert/60 hover:text-alert'
            : 'bg-signal text-ink shadow-[0_8px_24px_-6px_rgba(45,60,255,0.55)] hover:brightness-110'
        }`}
      >
        {following ? (
          <UserCheck className="h-3.5 w-3.5" />
        ) : (
          <UserPlus className="h-3.5 w-3.5" />
        )}
        {isLoading ? 'Loading...' : following ? 'Following' : 'Follow'}
      </motion.button>
      {error && (
        <p className="text-[11px] font-medium text-alert" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
