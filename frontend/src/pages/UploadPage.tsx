import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { FileAudio, UploadCloud } from 'lucide-react'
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
      setError('Select a valid audio file (MP3, WAV, OGG, FLAC, or M4A).')
      return
    }

    if (selected.size > MAX_FILE_BYTES) {
      setFile(null)
      setError('File exceeds the 50 MB limit.')
      return
    }

    setFile(selected)
    if (!title.trim()) {
      setTitle(selected.name.replace(/\.[^/.]+$/, '').slice(0, 100))
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (isUploading) return

    const trimmedTitle = title.trim()
    const trimmedDesc = description.trim()

    if (!file) {
      setError('Choose an audio file to upload.')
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
      setError(
        err instanceof ApiError
          ? err.message
          : 'Upload failed. Check your connection and try again.'
      )
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-grid-paper px-4 sm:px-6 py-10">
      <div className="mx-auto max-w-2xl studio-panel p-6 sm:p-8">
        <div className="border-b border-rule pb-5 mb-6">
          <h1 className="text-4xl sm:text-5xl font-serif text-ink tracking-[-0.02em]">
            Upload Audio Hook
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            MP3, WAV, OGG, FLAC, or M4A up to 50 MB.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          {error && (
            <div
              className="rounded-xl border border-alert/50 bg-alert/10 px-4 py-3 text-xs text-alert"
              role="alert"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="audio-file"
              className="block text-xs font-medium text-muted mb-2"
            >
              Audio file
            </label>
            <label
              htmlFor="audio-file"
              className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-rule bg-paper/70 px-6 py-8 text-center cursor-pointer hover:border-hook/60 hover:bg-surface/40 transition-colors"
            >
              {file ? (
                <>
                  <FileAudio className="h-7 w-7 text-hook" />
                  <span className="text-sm font-medium text-ink">
                    {file.name}
                  </span>
                  <span className="font-mono text-xs text-muted tabular">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </>
              ) : (
                <>
                  <UploadCloud className="h-7 w-7 text-muted" />
                  <span className="text-sm font-medium text-ink">
                    Choose an audio file
                  </span>
                  <span className="text-xs text-muted">
                    Max size 50 MB
                  </span>
                </>
              )}
              <input
                id="audio-file"
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="sr-only"
              />
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="track-title"
                className="text-xs font-medium text-muted"
              >
                Title
              </label>
              <span className="font-mono text-[11px] text-muted tabular">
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
              placeholder="Late Night Breakbeat"
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-signal focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="track-description"
                className="text-xs font-medium text-muted"
              >
                Description
              </label>
              <span className="font-mono text-[11px] text-muted tabular">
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
              placeholder="Gear used, BPM, key, or studio notes..."
              className="w-full rounded-xl border border-rule bg-paper/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-signal focus:outline-none"
            />
          </div>

          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-xs text-ink tabular">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full bg-hook transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isUploading || !file || !title.trim()}
            className="w-full cursor-pointer rounded-full bg-hook px-5 py-3 text-xs font-semibold text-paper shadow-[0_10px_28px_-6px_rgba(228,255,58,0.45)] hover:brightness-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? `Uploading (${progress}%)...` : 'Publish track'}
          </button>
        </form>
      </div>
    </div>
  )
}
