import type { Queryable } from './db.js'
import { TRACK_SELECT, type TrackRow } from './tracks.js'
import { UnknownCursorError, type TrackPageOptions } from './track-pages.js'

export const likeStatusSchema = {
  type: 'object', additionalProperties: false,
  properties: { liked: { type: 'boolean' } },
} as const

export const likeResultSchema = {
  type: 'object', additionalProperties: false,
  properties: { liked: { type: 'boolean' }, likeCount: { type: 'number' } },
} as const

async function trackExists(db: Queryable, trackId: string): Promise<boolean> {
  const { rows } = await db.query('SELECT id FROM tracks WHERE id = $1', [trackId])
  return rows.length > 0
}

async function countLikes(db: Queryable, trackId: string): Promise<number> {
  const { rows } = await db.query('SELECT COUNT(*) AS like_count FROM likes WHERE track_id = $1', [trackId])
  return Number((rows[0] as { like_count: string }).like_count)
}

export async function likeTrack(db: Queryable, userId: string, trackId: string) {
  if (!(await trackExists(db, trackId))) return null
  // Conflict handling makes retries safe when clients repeat the PUT.
  await db.query('INSERT INTO likes (user_id, track_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, trackId])
  return { liked: true as const, likeCount: await countLikes(db, trackId) }
}

export async function unlikeTrack(db: Queryable, userId: string, trackId: string) {
  if (!(await trackExists(db, trackId))) return null
  await db.query('DELETE FROM likes WHERE user_id = $1 AND track_id = $2', [userId, trackId])
  return { liked: false as const, likeCount: await countLikes(db, trackId) }
}

export async function getLikeStatus(db: Queryable, userId: string, trackId: string): Promise<boolean | null> {
  if (!(await trackExists(db, trackId))) return null
  const { rows } = await db.query('SELECT 1 FROM likes WHERE user_id = $1 AND track_id = $2', [userId, trackId])
  return rows.length > 0
}

export async function listLikedTracks(db: Queryable, userId: string, options: TrackPageOptions) {
  if (options.before) {
    const { rows } = await db.query('SELECT track_id FROM likes WHERE user_id = $1 AND track_id = $2', [userId, options.before])
    if (!rows.length) throw new UnknownCursorError('Unknown track cursor')
  }
  const params: unknown[] = [userId]
  const cursor = options.before ? `AND (l.created_at, l.track_id) < (SELECT created_at, track_id FROM likes WHERE user_id = $1 AND track_id = $2)` : ''
  if (options.before) params.push(options.before)
  params.push(options.limit + 1)
  const { rows } = await db.query(
    `SELECT ${TRACK_SELECT} FROM likes l JOIN tracks t ON t.id = l.track_id JOIN users u ON u.id = t.owner_id
     WHERE l.user_id = $1 ${cursor} ORDER BY l.created_at DESC, l.track_id DESC LIMIT $${params.length}`,
    params
  )
  const page = rows as TrackRow[]
  const hasMore = page.length > options.limit
  const pageRows = hasMore ? page.slice(0, options.limit) : page
  return { rows: pageRows, nextBefore: hasMore ? pageRows.at(-1)?.id ?? null : null }
}
