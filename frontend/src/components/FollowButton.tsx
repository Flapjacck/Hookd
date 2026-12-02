import { useEffect, useState } from 'react'
import { Link } from 'react-router'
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

  if (isOwnProfile) {
    return null
  }

  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex items-center justify-center rounded border-2 border-ink bg-signal px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
      >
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
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to update follow status.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isLoading || isSubmitting}
        className={`inline-flex items-center justify-center rounded border-2 border-ink px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed ${
          following
            ? 'bg-paper text-ink hover:bg-alert/10'
            : 'bg-signal text-paper'
        }`}
      >
        {isLoading ? 'Loading...' : following ? 'Following' : 'Follow'}
      </button>
      {error && (
        <p className="text-[11px] font-medium text-alert" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
