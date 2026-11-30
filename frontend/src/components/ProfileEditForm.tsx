import { useState, type FormEvent } from 'react'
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
      setStatusMessage('Profile updated successfully.')
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message)
      } else {
        setErrorMessage('Failed to update profile. Please check your connection.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-xl border-2 border-ink bg-card p-6 shadow-[6px_6px_0px_0px_rgba(17,17,17,1)]">
      <div className="border-b-2 border-ink pb-4 mb-5">
        <span className="label hook-mark text-[10px]">EDITABLE CREDENTIALS</span>
        <h2 className="mt-1 text-2xl font-serif text-ink tracking-tight">
          Public Profile Details
        </h2>
        <p className="text-xs text-muted">
          Update how your name and biography appear across the platform.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="mb-4 rounded border-l-4 border-signal bg-signal/10 p-3 text-xs text-ink font-medium"
        >
          <strong className="text-signal uppercase tracking-wider block mb-0.5">
            Success
          </strong>
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-4 rounded border-l-4 border-alert bg-alert/10 p-3 text-xs text-ink font-medium"
        >
          <strong className="text-alert uppercase tracking-wider block mb-0.5">
            Error
          </strong>
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="edit-name" className="block label text-ink mb-1.5">
            Display Name
          </label>
          <input
            id="edit-name"
            type="text"
            required
            maxLength={50}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2 text-sm text-ink focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="edit-bio" className="label text-ink">
              Biography
            </label>
            <span className="text-[11px] font-mono text-muted">
              {bio.length} / 500
            </span>
          </div>
          <textarea
            id="edit-bio"
            rows={3}
            maxLength={500}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-md border-2 border-rule bg-paper/50 px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-signal focus:bg-card focus:shadow-[3px_3px_0px_0px_#2d3cff] focus:outline-none transition-all resize-none"
            placeholder="Tell other listeners about your sound, instruments, or influences..."
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !isDirty}
          className="cursor-pointer rounded-md bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_#2d3cff] hover:bg-signal hover:shadow-[4px_4px_0px_0px_#111111] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_0px_#111111] disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0 transition-all"
        >
          {isSubmitting ? 'Saving Changes...' : 'Save Profile Changes →'}
        </button>
      </form>
    </div>
  )
}
