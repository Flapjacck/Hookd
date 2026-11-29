import type { Queryable } from './db.js'

export const followStatusSchema = {
  type: 'object', additionalProperties: false,
  properties: { following: { type: 'boolean' } },
} as const

export const followResultSchema = {
  type: 'object', additionalProperties: false,
  properties: { following: { type: 'boolean' }, followerCount: { type: 'number' } },
} as const

export async function userExists(db: Queryable, userId: string): Promise<boolean> {
  const { rows } = await db.query('SELECT id FROM users WHERE id = $1', [userId])
  return rows.length > 0
}

export async function countFollowers(db: Queryable, userId: string): Promise<number> {
  const { rows } = await db.query('SELECT COUNT(*) AS follower_count FROM follows WHERE followee_id = $1', [userId])
  return Number((rows[0] as { follower_count: string }).follower_count)
}

export async function followUser(db: Queryable, followerId: string, followeeId: string) {
  if (!(await userExists(db, followeeId))) return null
  // Conflict handling keeps retried requests from inflating the count.
  await db.query('INSERT INTO follows (follower_id, followee_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [followerId, followeeId])
  return { following: true as const, followerCount: await countFollowers(db, followeeId) }
}

export async function unfollowUser(db: Queryable, followerId: string, followeeId: string) {
  if (!(await userExists(db, followeeId))) return null
  await db.query('DELETE FROM follows WHERE follower_id = $1 AND followee_id = $2', [followerId, followeeId])
  return { following: false as const, followerCount: await countFollowers(db, followeeId) }
}

export async function isFollowing(db: Queryable, followerId: string, followeeId: string): Promise<boolean | null> {
  if (!(await userExists(db, followeeId))) return null
  const { rows } = await db.query('SELECT 1 FROM follows WHERE follower_id = $1 AND followee_id = $2', [followerId, followeeId])
  return rows.length > 0
}
