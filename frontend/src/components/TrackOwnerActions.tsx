import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Pencil, Trash2 } from 'lucide-react'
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
    <div className="mt-7 border-t border-rule pt-6 space-y-4">
      {error && (
        <div
          className="rounded-xl border border-alert/50 bg-alert/10 px-4 py-2.5 text-xs text-alert"
          role="alert"
        >
          {error}
        </div>
      )}

      {isEditing ? (
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div>
            <label htmlFor="edit-title" className="block text-xs font-medium text-muted mb-1.5">
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="edit-desc" className="block text-xs font-medium text-muted mb-1.5">
              Description
            </label>
            <textarea
              id="edit-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={3}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink focus:border-signal focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-full bg-hook px-5 py-2 text-xs font-semibold text-paper hover:brightness-95 transition disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save changes'}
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
              className="cursor-pointer rounded-full border border-rule bg-surface px-4 py-2 text-xs font-medium text-muted hover:text-ink"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setIsEditing(true)
              setConfirmDelete(false)
            }}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-rule bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-hook/60 hover:text-hook transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit track
          </button>

          {confirmDelete ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-alert font-medium">
                Delete permanently?
              </span>
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={isSubmitting}
                className="cursor-pointer rounded-full bg-alert px-4 py-2 text-xs font-semibold text-paper disabled:opacity-50"
              >
                {isSubmitting ? 'Deleting...' : 'Confirm delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={isSubmitting}
                className="cursor-pointer rounded-full border border-rule bg-surface px-3.5 py-2 text-xs text-muted hover:text-ink"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-alert/40 bg-alert/10 px-4 py-2 text-xs font-medium text-alert hover:bg-alert hover:text-paper transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  )
}
