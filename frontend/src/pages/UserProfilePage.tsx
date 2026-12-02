import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router'
import { apiFetch, ApiError } from '../api/client'
import { useAuth } from '../context/useAuth'
import Logo from '../components/Logo'
import FollowButton from '../components/FollowButton'
import UserUploads from '../components/UserUploads'

interface PublicUser {
  id: string
  displayName: string
  bio: string
  createdAt: string
  followerCount: number
  followingCount: number
  trackCount: number
}

export default function UserProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const [profile, setProfile] = useState<PublicUser | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(id))
  const [notFound, setNotFound] = useState(!id)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return

    let cancelled = false

    apiFetch<PublicUser>(`/api/users/${id}`)
      .then((data) => {
        if (!cancelled) setProfile(data)
      })
      .catch((err) => {
        if (cancelled) return
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
          setNotFound(true)
        } else {
          setError('Unable to load creator profile. Please try again.')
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
      <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
        <div className="mx-auto max-w-4xl rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)] animate-pulse">
          <div className="h-6 w-32 rounded bg-rule/50 mb-4" />
          <div className="h-10 w-64 rounded bg-rule/50 mb-3" />
          <div className="h-4 w-full max-w-md rounded bg-rule/50" />
        </div>
      </div>
    )
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
        <div className="mx-auto max-w-2xl rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)]">
          <span className="label text-alert">404 — Not Found</span>
          <h1 className="mt-2 text-4xl font-serif text-ink">
            {error || 'Creator not found'}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {error
              ? 'There was a problem fetching this profile.'
              : 'No creator matches that profile ID, or the account may have been removed.'}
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

  const isOwnProfile = user?.id === profile.id

  return (
    <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b-2 border-ink pb-6">
            <div className="flex items-start gap-4">
              <div className="rounded-lg border-2 border-ink bg-paper p-3 shadow-[3px_3px_0px_0px_rgba(17,17,17,1)]">
                <Logo className="h-10 w-10 text-signal" />
              </div>
              <div>
                <span className="label hook-mark text-[10px]">
                  PUBLIC CREATOR
                </span>
                <h1 className="mt-1 text-4xl font-serif text-ink tracking-tight">
                  {profile.displayName}
                </h1>
                <p className="mt-1 text-xs text-muted font-sans">
                  Member since{' '}
                  <span className="font-medium text-ink">
                    {new Date(profile.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start">
              {isOwnProfile ? (
                <Link
                  to="/me"
                  className="inline-flex items-center justify-center rounded border-2 border-ink bg-paper px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] hover:bg-signal hover:text-paper transition-colors"
                >
                  Edit Profile
                </Link>
              ) : (
                <FollowButton
                  userId={profile.id}
                  onFollowerCountChange={(count) =>
                    setProfile((prev) =>
                      prev ? { ...prev, followerCount: count } : prev
                    )
                  }
                />
              )}
            </div>
          </div>

          <div className="mt-6">
            <h2 className="label text-muted mb-2">Bio</h2>
            <p className="text-sm text-ink leading-relaxed whitespace-pre-line">
              {profile.bio || (
                <span className="text-muted italic">No bio yet.</span>
              )}
            </p>
          </div>

          <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-rule pt-6">
            <div className="rounded border border-rule bg-paper/60 p-4 text-center">
              <dt className="label text-muted mb-1">Followers</dt>
              <dd className="text-2xl font-serif text-ink">
                {profile.followerCount}
              </dd>
            </div>
            <div className="rounded border border-rule bg-paper/60 p-4 text-center">
              <dt className="label text-muted mb-1">Following</dt>
              <dd className="text-2xl font-serif text-ink">
                {profile.followingCount}
              </dd>
            </div>
            <div className="rounded border border-rule bg-paper/60 p-4 text-center">
              <dt className="label text-muted mb-1">Tracks</dt>
              <dd className="text-2xl font-serif text-ink">
                {profile.trackCount}
              </dd>
            </div>
          </dl>
        </div>

        <UserUploads userId={profile.id} isOwnProfile={isOwnProfile} />
      </div>
    </div>
  )
}
