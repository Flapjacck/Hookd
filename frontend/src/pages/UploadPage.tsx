import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { uploadTrack } from '../api/tracks'

const MAX_FILE_BYTES = 50 * 1024 * 1024

export default function UploadPage() {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [progress, setProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null
    setError('')

    if (!selected) {
      setFile(null)
      return
    }

    if (!selected.type.startsWith('audio/')) {
      setFile(null)
      setError('Please select a valid audio file (audio/*).')
      return
    }

    if (selected.size > MAX_FILE_BYTES) {
      setFile(null)
      setError('File exceeds the 50 MB limit.')
      return
    }

    setFile(selected)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (isUploading) return

    const trimmedTitle = title.trim()
    const trimmedDesc = description.trim()

    if (!file) {
      setError('Please choose an audio file to upload.')
      return
    }

    if (!trimmedTitle || trimmedTitle.length > 100) {
      setError('Title is required and must be 100 characters or fewer.')
      return
    }

    if (trimmedDesc.length > 2000) {
      setError('Description must not exceed 2000 characters.')
      return
    }

    const formData = new FormData()
    formData.append('file', file)
    formData.append('title', trimmedTitle)
    if (trimmedDesc) {
      formData.append('description', trimmedDesc)
    }

    try {
      setIsUploading(true)
      setProgress(0)
      setError('')
      const track = await uploadTrack(formData, setProgress)
      navigate(`/tracks/${track.id}`)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Upload failed. Please check your connection and try again.')
      }
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-grid-paper px-6 py-12">
      <div className="mx-auto max-w-2xl rounded-xl border-2 border-ink bg-card p-8 shadow-[8px_8px_0px_0px_rgba(17,17,17,1)]">
        <div className="border-b-2 border-ink pb-5 mb-6">
          <span className="label hook-mark text-[10px]">STUDIO UPLOAD</span>
          <h1 className="mt-2 text-4xl font-serif text-ink tracking-tight">
            Upload Audio Hook
          </h1>
          <p className="mt-1 text-xs text-muted">
            MP3, WAV, OGG, FLAC, or M4A up to 50 MB.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          {error && (
            <div
              className="rounded border-2 border-alert bg-alert/10 px-4 py-3 text-xs font-medium text-alert"
              role="alert"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="audio-file" className="label block text-ink mb-2">
              Audio File *
            </label>
            <input
              id="audio-file"
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              disabled={isUploading}
              className="block w-full rounded border-2 border-ink bg-paper px-3 py-2 text-xs font-mono text-ink file:mr-4 file:rounded file:border file:border-ink file:bg-card file:px-3 file:py-1 file:text-xs file:font-bold file:text-ink"
            />
            {file && (
              <p className="mt-1.5 text-[11px] font-mono text-muted">
                Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="track-title" className="label text-ink">
                Title *
              </label>
              <span className="font-mono text-[11px] text-muted">
                {title.length} / 100
              </span>
            </div>
            <input
              id="track-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              required
              disabled={isUploading}
              placeholder="e.g. Late Night Breakbeat"
              className="w-full rounded border-2 border-ink bg-paper px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-signal"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="track-description" className="label text-ink">
                Description
              </label>
              <span className="font-mono text-[11px] text-muted">
                {description.length} / 2000
              </span>
            </div>
            <textarea
              id="track-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={2000}
              rows={4}
              disabled={isUploading}
              placeholder="Gear used, BPM, key, or notes..."
              className="w-full rounded border-2 border-ink bg-paper px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-signal"
            />
          </div>

          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-ink">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded border border-ink bg-paper">
                <div
                  className="h-full bg-signal transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isUploading || !file || !title.trim()}
            className="w-full cursor-pointer rounded border-2 border-ink bg-signal px-4 py-3 text-xs font-mono font-bold uppercase tracking-wider text-paper shadow-[4px_4px_0px_0px_rgba(17,17,17,1)] transition-transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? `Uploading (${progress}%)...` : 'Publish Track'}
          </button>
        </form>
      </div>
    </div>
  )
}
