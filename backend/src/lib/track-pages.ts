import type { FastifyReply } from 'fastify'
import type { Queryable } from './db.js'
import { TRACK_SELECT, toTrackJson, type TrackRow } from './tracks.js'

// A class keeps cursor handling stable when its human-readable message changes.
export class UnknownCursorError extends Error {}

export type TrackPageOptions = { limit: number; before?: string }
export type TrackPage = { rows: TrackRow[]; nextBefore: string | null }

async function listTracks(
  db: Queryable,
  options: TrackPageOptions,
  filter: { ownerId?: string; followerId?: string; search?: string } = {}
): Promise<TrackPage> {
  if (options.before) {
    const { rows } = await db.query('SELECT id FROM tracks WHERE id = $1', [
      options.before,
    ])
    if (rows.length === 0) throw new UnknownCursorError('Unknown track cursor')
  }

  const params: unknown[] = []
  const conditions: string[] = []
  if (filter.ownerId) {
    params.push(filter.ownerId)
    conditions.push(`t.owner_id = $${params.length}`)
  }
  if (filter.followerId) {
    params.push(filter.followerId)
    // The follows primary key supports this lookup without another index.
    conditions.push(`t.owner_id IN (SELECT followee_id FROM follows WHERE follower_id = $${params.length})`)
  }
  if (filter.search) {
    params.push(`%${escapeLike(filter.search)}%`)
    conditions.push(`(t.title ILIKE $${params.length} ESCAPE '\\' OR u.display_name ILIKE $${params.length} ESCAPE '\\')`)
  }
  if (options.before) {
    params.push(options.before)
    // Keep the cursor lookup in Postgres to preserve microseconds and break ties.
    conditions.push(
      `(t.created_at, t.id) < (SELECT created_at, id FROM tracks WHERE id = $${params.length})`
    )
  }
  params.push(options.limit + 1)
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const { rows } = await db.query(
    `SELECT ${TRACK_SELECT}
     FROM tracks t JOIN users u ON u.id = t.owner_id
     ${where}
     ORDER BY t.created_at DESC, t.id DESC
     LIMIT $${params.length}`,
    params
  )
  const trackRows = rows as TrackRow[]
  // Fetch one extra row to tell callers whether another page exists.
  const hasMore = trackRows.length > options.limit
  const pageRows = hasMore ? trackRows.slice(0, options.limit) : trackRows
  return {
    rows: pageRows,
    nextBefore: hasMore ? pageRows[pageRows.length - 1]?.id ?? null : null,
  }
}

// Escape wildcards so user input like "100%" matches literally.
export function escapeLike(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_')
}

export function listRecentTracks(
  db: Queryable,
  options: TrackPageOptions
): Promise<TrackPage> {
  return listTracks(db, options)
}

export function listTracksByOwner(
  db: Queryable,
  ownerId: string,
  options: TrackPageOptions
): Promise<TrackPage> {
  return listTracks(db, options, { ownerId })
}

export function listFollowingFeed(
  db: Queryable,
  followerId: string,
  options: TrackPageOptions
): Promise<TrackPage> {
  return listTracks(db, options, { followerId })
}

export function searchTracks(
  db: Queryable,
  query: string,
  options: TrackPageOptions
): Promise<TrackPage> {
  return listTracks(db, options, { search: query })
}

// One reply path keeps every paged list's shape and cursor errors the same.
export async function sendTrackPage(
  reply: FastifyReply,
  loadPage: () => Promise<TrackPage>
): Promise<FastifyReply> {
  try {
    const page = await loadPage()
    return reply.send({ tracks: page.rows.map(toTrackJson), nextBefore: page.nextBefore })
  } catch (err) {
    if (err instanceof UnknownCursorError) {
      return reply.code(400).send({ error: 'Bad Request' })
    }
    throw err
  }
}
