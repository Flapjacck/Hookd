import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router'
import { ArrowLeft, Calendar, Settings2 } from 'lucide-react'
import { apiFetch, ApiError } from '../api/client'
import { useAuth } from '../context/useAuth'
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
      <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
        <div className="mx-auto max-w-5xl studio-panel p-8 animate-pulse">
          <div className="h-10 w-64 rounded bg-surface mb-4" />
          <div className="h-4 w-full max-w-md rounded bg-surface" />
        </div>
      </div>
    )
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
        <div className="mx-auto max-w-2xl studio-panel p-10">
          <h1 className="text-4xl font-serif text-ink">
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

  const isOwnProfile = user?.id === profile.id
  const initials = profile.displayName
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-5xl space-y-10">
        <div className="studio-panel p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 border-b border-rule pb-7">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-rule bg-surface font-serif text-2xl text-hook">
                {initials}
              </div>
              <div>
                <h1 className="text-4xl sm:text-5xl font-serif text-ink tracking-[-0.02em]">
                  {profile.displayName}
                </h1>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-muted">
                  <Calendar className="h-3.5 w-3.5" />
                  Joined{' '}
                  {new Date(profile.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start">
              {isOwnProfile ? (
                <Link
                  to="/me"
                  className="inline-flex items-center gap-2 rounded-full border border-rule bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-hook/60 hover:text-hook transition-colors"
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  Edit profile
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

          <p className="mt-6 max-w-2xl text-sm text-ink/90 leading-relaxed whitespace-pre-line">
            {profile.bio || (
              <span className="text-muted italic">No bio yet.</span>
            )}
          </p>

          <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-rule pt-6">
            <div className="rounded-xl bg-paper/70 border border-rule/70 px-4 py-3.5">
              <dt className="text-xs text-muted">Followers</dt>
              <dd className="mt-1 text-2xl font-serif text-ink tabular">
                {profile.followerCount}
              </dd>
            </div>
            <div className="rounded-xl bg-paper/70 border border-rule/70 px-4 py-3.5">
              <dt className="text-xs text-muted">Following</dt>
              <dd className="mt-1 text-2xl font-serif text-ink tabular">
                {profile.followingCount}
              </dd>
            </div>
            <div className="rounded-xl bg-paper/70 border border-rule/70 px-4 py-3.5">
              <dt className="text-xs text-muted">Tracks</dt>
              <dd className="mt-1 text-2xl font-serif text-ink tabular">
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
