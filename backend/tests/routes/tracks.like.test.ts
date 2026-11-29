import assert from 'node:assert'
import { before, test } from 'node:test'
import Fastify from 'fastify'
import authPlugin from '../../src/plugins/auth.js'
import likeRoutes from '../../src/routes/tracks/like.js'
import likedTracksRoute from '../../src/routes/me/likes.js'

const USER = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
const TRACK = '11111111-1111-1111-1111-111111111111'
before(() => { process.env.JWT_SECRET = 'test-jwt-secret-at-least-32-characters-long-for-unit-tests' })

async function setup() {
  const liked = new Set<string>()
  const calls: { text: string; params?: unknown[] }[] = []
  const db = { query: async (text: string, params?: unknown[]) => {
    calls.push({ text, params })
    if (text.includes('SELECT id FROM tracks')) return { rows: params?.[0] === TRACK ? [{ id: TRACK }] : [] }
    if (text.startsWith('INSERT INTO likes')) { liked.add(`${params?.[0]}:${params?.[1]}`); return { rows: [] } }
    if (text.startsWith('DELETE FROM likes')) { liked.delete(`${params?.[0]}:${params?.[1]}`); return { rows: [] } }
    if (text.includes('COUNT(*) AS like_count')) return { rows: [{ like_count: String([...liked].filter((key) => key.endsWith(`:${params?.[0]}`)).length) }] }
    if (text.startsWith('SELECT 1 FROM likes')) return { rows: liked.has(`${params?.[0]}:${params?.[1]}`) ? [{ '?column?': 1 }] : [] }
    if (text.includes('SELECT track_id FROM likes')) return { rows: liked.has(`${params?.[0]}:${params?.[1]}`) ? [{ track_id: TRACK }] : [] }
    if (text.includes('FROM likes l JOIN tracks')) return { rows: [] }
    return { rows: [] }
  } }
  const app = Fastify({ logger: false })
  await app.register(authPlugin)
  app.decorate('db', db as never)
  await app.register(likeRoutes)
  await app.register(likedTracksRoute)
  const token = app.jwt.sign({ sub: USER, role: 'user' })
  const headers = { authorization: `Bearer ${token}` }
  return { app, headers, calls }
}

test('like, unlike and status endpoints are authenticated and idempotent', async () => {
  const { app, headers } = await setup()
  const url = `/api/tracks/${TRACK}/like`
  assert.strictEqual((await app.inject({ method: 'PUT', url })).statusCode, 401)
  assert.deepStrictEqual((await app.inject({ method: 'PUT', url, headers })).json(), { liked: true, likeCount: 1 })
  assert.deepStrictEqual((await app.inject({ method: 'PUT', url, headers })).json(), { liked: true, likeCount: 1 })
  assert.deepStrictEqual((await app.inject({ method: 'GET', url, headers })).json(), { liked: true })
  assert.deepStrictEqual((await app.inject({ method: 'DELETE', url, headers })).json(), { liked: false, likeCount: 0 })
  assert.deepStrictEqual((await app.inject({ method: 'DELETE', url, headers })).json(), { liked: false, likeCount: 0 })
  assert.deepStrictEqual((await app.inject({ method: 'GET', url, headers })).json(), { liked: false })
  assert.strictEqual((await app.inject({ method: 'GET', url: '/api/me/likes' })).statusCode, 401)
  assert.strictEqual((await app.inject({ method: 'GET', url: `/api/tracks/${TRACK}/like` })).statusCode, 401)
  assert.strictEqual((await app.inject({ method: 'DELETE', url, headers: {} })).statusCode, 401)
  assert.strictEqual((await app.inject({ method: 'GET', url: `/api/me/likes`, headers })).statusCode, 200)
  assert.strictEqual((await app.inject({ method: 'GET', url: `/api/tracks/${TRACK}/like`, headers })).statusCode, 200)
  await app.close()
})

test('like routes validate ids and distinguish missing tracks', async () => {
  const { app, headers } = await setup()
  assert.strictEqual((await app.inject({ method: 'PUT', url: '/api/tracks/nope/like', headers })).statusCode, 400)
  for (const method of ['PUT', 'DELETE', 'GET'] as const) {
    assert.strictEqual((await app.inject({ method, url: `/api/tracks/22222222-2222-2222-2222-222222222222/like`, headers })).statusCode, 404)
  }
  await app.close()
})

test('liked track paging rejects invalid parameters', async () => {
  const { app, headers } = await setup()
  for (const query of ['?limit=0', '?limit=51', '?before=nope', `?before=${TRACK}`]) {
    assert.strictEqual((await app.inject({ method: 'GET', url: `/api/me/likes${query}`, headers })).statusCode, 400)
  }
  await app.close()
})
