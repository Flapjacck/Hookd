import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { deleteTrack, updateTrack, type Track } from '../api/tracks'

interface TrackOwnerActionsProps {
  track: Track
  onUpdated: (updated: Track) => void
}

export default function TrackOwnerActions({
  track,
  onUpdated,
}: TrackOwnerActionsProps) {
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(track.title)
  const [description, setDescription] = useState(track.description)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSave(e: FormEvent) {
    e.preventDefault()
    const trimmedTitle = title.trim()
    const trimmedDesc = description.trim()

    if (!trimmedTitle || trimmedTitle.length > 100) {
      setError('Title must be between 1 and 100 characters.')
      return
    }
    if (trimmedDesc.length > 2000) {
      setError('Description must not exceed 2000 characters.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      const updated = await updateTrack(track.id, {
        title: trimmedTitle,
        description: trimmedDesc,
      })
      onUpdated(updated)
      setIsEditing(false)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to update track.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDelete() {
    try {
      setIsSubmitting(true)
      setError('')
      await deleteTrack(track.id)
      navigate(`/users/${track.owner.id}`, { replace: true })
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Failed to delete track.'
      )
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mt-6 border-t-2 border-ink pt-6 space-y-4">
      {error && (
        <div
          className="rounded border-2 border-alert bg-alert/10 px-4 py-2.5 text-xs font-medium text-alert"
          role="alert"
        >
          {error}
        </div>
      )}

      {isEditing ? (
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div>
            <label htmlFor="edit-title" className="label block text-ink mb-1">
              Title *
            </label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              required
              disabled={isSubmitting}
              className="w-full rounded border-2 border-ink bg-paper px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-signal"
            />
          </div>
          <div>
            <label htmlFor="edit-desc" className="label block text-ink mb-1">
              Description
            </label>
            <textarea
              id="edit-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={3}
              disabled={isSubmitting}
              className="w-full rounded border-2 border-ink bg-paper px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-signal"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded border-2 border-ink bg-signal px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false)
                setTitle(track.title)
                setDescription(track.description)
                setError('')
              }}
              disabled={isSubmitting}
              className="cursor-pointer rounded border-2 border-ink bg-paper px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-ink"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIsEditing(true)
              setConfirmDelete(false)
            }}
            className="cursor-pointer rounded border-2 border-ink bg-paper px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-ink shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] hover:bg-signal hover:text-paper transition-colors"
          >
            Edit Track
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-alert font-bold">
                Delete permanently?
              </span>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={isSubmitting}
                className="cursor-pointer rounded border-2 border-ink bg-alert px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider text-paper disabled:opacity-50"
              >
                {isSubmitting ? 'Deleting...' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={isSubmitting}
                className="cursor-pointer rounded border border-rule bg-paper px-3 py-2 text-xs font-mono text-ink"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="cursor-pointer rounded border-2 border-ink bg-paper px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-alert shadow-[3px_3px_0px_0px_rgba(17,17,17,1)] hover:bg-alert hover:text-paper transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  )
}
