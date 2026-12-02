import { apiFetch } from './client'
import type { TrackPage } from './tracks'

function buildPageQuery(params?: { limit?: number; before?: string }): string {
  const search = new URLSearchParams()
  if (params?.limit !== undefined) search.set('limit', String(params.limit))
  if (params?.before) search.set('before', params.before)
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

export async function getLikeStatus(
  trackId: string
): Promise<{ liked: boolean }> {
  return apiFetch<{ liked: boolean }>(`/api/tracks/${trackId}/like`)
}

export async function likeTrack(
  trackId: string
): Promise<{ liked: boolean; likeCount: number }> {
  return apiFetch<{ liked: boolean; likeCount: number }>(
    `/api/tracks/${trackId}/like`,
    { method: 'PUT' }
  )
}

export async function unlikeTrack(
  trackId: string
): Promise<{ liked: boolean; likeCount: number }> {
  return apiFetch<{ liked: boolean; likeCount: number }>(
    `/api/tracks/${trackId}/like`,
    { method: 'DELETE' }
  )
}

export async function listLikedTracks(params?: {
  limit?: number
  before?: string
}): Promise<TrackPage> {
  return apiFetch<TrackPage>(`/api/me/likes${buildPageQuery(params)}`)
}

export async function listFollowingFeed(params?: {
  limit?: number
  before?: string
}): Promise<TrackPage> {
  return apiFetch<TrackPage>(`/api/me/feed${buildPageQuery(params)}`)
}

export async function searchTracks(
  q: string,
  params?: { limit?: number; before?: string }
): Promise<TrackPage> {
  const search = new URLSearchParams()
  search.set('q', q)
  if (params?.limit !== undefined) search.set('limit', String(params.limit))
  if (params?.before) search.set('before', params.before)
  return apiFetch<TrackPage>(`/api/search?${search.toString()}`)
}
