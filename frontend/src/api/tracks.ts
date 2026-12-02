import { apiFetch, ApiError, getAccessToken } from './client'

export interface TrackOwner {
  id: string
  displayName: string
}

export interface Track {
  id: string
  title: string
  description: string
  contentType: string
  sizeBytes: number
  playCount: number
  likeCount: number
  createdAt: string
  updatedAt: string
  owner: TrackOwner
}

export interface TrackPage {
  tracks: Track[]
  nextBefore: string | null
}

function buildPageQuery(params?: { limit?: number; before?: string }): string {
  const search = new URLSearchParams()
  if (params?.limit !== undefined) search.set('limit', String(params.limit))
  if (params?.before) search.set('before', params.before)
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

export async function listTracks(params?: {
  limit?: number
  before?: string
}): Promise<TrackPage> {
  return apiFetch<TrackPage>(`/api/tracks${buildPageQuery(params)}`)
}

export async function listUserTracks(
  userId: string,
  params?: { limit?: number; before?: string }
): Promise<TrackPage> {
  return apiFetch<TrackPage>(
    `/api/users/${userId}/tracks${buildPageQuery(params)}`
  )
}

export async function getTrack(id: string): Promise<Track> {
  return apiFetch<Track>(`/api/tracks/${id}`)
}

export async function updateTrack(
  id: string,
  fields: { title?: string; description?: string }
): Promise<Track> {
  return apiFetch<Track>(`/api/tracks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(fields),
  })
}

export async function deleteTrack(id: string): Promise<void> {
  return apiFetch<void>(`/api/tracks/${id}`, { method: 'DELETE' })
}

export async function recordPlay(id: string): Promise<{ playCount: number }> {
  return apiFetch<{ playCount: number }>(`/api/tracks/${id}/play`, {
    method: 'POST',
  })
}

export function getTrackStreamUrl(id: string): string {
  return `/api/tracks/${id}/stream`
}

export function getTrackDownloadUrl(id: string): string {
  return `/api/tracks/${id}/download`
}

export function uploadTrack(
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<Track> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/tracks')
    xhr.withCredentials = true

    const token = getAccessToken()
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      let data: unknown = null
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null
      } catch {
        data = null
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data as Track)
        return
      }

      const message =
        data && typeof data === 'object' && 'error' in data
          ? String((data as { error: unknown }).error)
          : `Upload failed (${xhr.status})`
      reject(new ApiError(xhr.status, message, data))
    }

    xhr.onerror = () => {
      reject(new ApiError(0, 'Network error during upload.'))
    }

    xhr.send(formData)
  })
}
