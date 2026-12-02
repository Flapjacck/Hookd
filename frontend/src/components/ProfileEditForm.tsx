import { useState, type FormEvent } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { ApiError } from '../api/client'

export default function ProfileEditForm() {
  const { user, updateProfile } = useAuth()

  const [displayName, setDisplayName] = useState(user?.displayName || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!user) return null

  const isDirty =
    displayName.trim() !== user.displayName || bio.trim() !== user.bio

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmedName = displayName.trim()
    const trimmedBio = bio.trim()

    if (!trimmedName || trimmedName.length > 50) {
      setErrorMessage('Display name must be between 1 and 50 characters.')
      setStatusMessage('')
      return
    }

    if (trimmedBio.length > 500) {
      setErrorMessage('Bio must not exceed 500 characters.')
      setStatusMessage('')
      return
    }

    try {
      setIsSubmitting(true)
      setErrorMessage('')
      setStatusMessage('')
      await updateProfile({
        displayName: trimmedName,
        bio: trimmedBio,
      })
      setStatusMessage('Profile saved.')
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : 'Failed to update profile. Check your connection.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="studio-panel p-6">
      <div className="border-b border-rule pb-4 mb-5">
        <h2 className="text-2xl font-serif text-ink">Public Identity</h2>
        <p className="mt-1 text-xs text-muted">
          Shown on your creator profile and track uploads.
        </p>
      </div>

      {statusMessage && (
        <div
          className="mb-4 flex items-center gap-2 rounded-xl border border-hook/40 bg-hook/10 px-3.5 py-2.5 text-xs text-hook"
          role="status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          className="mb-4 rounded-xl border border-alert/50 bg-alert/10 px-3.5 py-2.5 text-xs text-alert"
          role="alert"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="displayName"
              className="text-xs font-medium text-muted"
            >
              Display name
            </label>
            <span className="font-mono text-[11px] text-muted tabular">
              {displayName.trim().length} / 50
            </span>
          </div>
          <input
            id="displayName"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={50}
            required
            className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="bio" className="text-xs font-medium text-muted">
              Creator bio
            </label>
            <span
              className={`font-mono text-[11px] tabular ${
                bio.length > 480 ? 'text-alert' : 'text-muted'
              }`}
            >
              {bio.length} / 500
            </span>
          </div>
          <textarea
            id="bio"
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={500}
            placeholder="Tell listeners about your sound..."
            className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-signal focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={!isDirty || isSubmitting}
          className="w-full cursor-pointer rounded-full bg-hook px-5 py-2.5 text-xs font-semibold text-paper hover:brightness-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </section>
  )
}
