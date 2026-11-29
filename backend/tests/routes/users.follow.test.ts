import assert from 'node:assert'
import { before, test } from 'node:test'
import Fastify from 'fastify'
import authPlugin from '../../src/plugins/auth.js'
import followRoutes from '../../src/routes/users/follow.js'

const USER = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
const TARGET = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
before(() => { process.env.JWT_SECRET = 'test-jwt-secret-at-least-32-characters-long-for-unit-tests' })

async function setup(targetExists = true) {
  const follows = new Set<string>()
  const calls: string[] = []
  const db = { query: async (text: string, params?: unknown[]) => {
    calls.push(text)
    if (text.includes('SELECT id FROM users')) return { rows: targetExists ? [{ id: params?.[0] }] : [] }
    if (text.startsWith('INSERT INTO follows')) { follows.add(`${params?.[0]}:${params?.[1]}`); return { rows: [] } }
    if (text.startsWith('DELETE FROM follows')) { follows.delete(`${params?.[0]}:${params?.[1]}`); return { rows: [] } }
    if (text.includes('COUNT(*) AS follower_count')) return { rows: [{ follower_count: String([...follows].filter((entry) => entry.endsWith(`:${params?.[0]}`)).length) }] }
    if (text.startsWith('SELECT 1 FROM follows')) return { rows: follows.has(`${params?.[0]}:${params?.[1]}`) ? [{ '?column?': 1 }] : [] }
    return { rows: [] }
  } }
  const app = Fastify({ logger: false })
  await app.register(authPlugin)
  app.decorate('db', db as never)
  await app.register(followRoutes)
  const headers = { authorization: `Bearer ${app.jwt.sign({ sub: USER, role: 'user' })}` }
  return { app, headers, calls }
}

test('follow, status and unfollow are authenticated and idempotent', async () => {
  const { app, headers } = await setup()
  const url = `/api/users/${TARGET}/follow`
  assert.strictEqual((await app.inject({ method: 'PUT', url })).statusCode, 401)
  assert.strictEqual((await app.inject({ method: 'DELETE', url })).statusCode, 401)
  assert.strictEqual((await app.inject({ method: 'GET', url })).statusCode, 401)
  assert.deepStrictEqual((await app.inject({ method: 'PUT', url, headers })).json(), { following: true, followerCount: 1 })
  assert.deepStrictEqual((await app.inject({ method: 'PUT', url, headers })).json(), { following: true, followerCount: 1 })
  assert.deepStrictEqual((await app.inject({ method: 'GET', url, headers })).json(), { following: true })
  assert.deepStrictEqual((await app.inject({ method: 'DELETE', url, headers })).json(), { following: false, followerCount: 0 })
  assert.deepStrictEqual((await app.inject({ method: 'DELETE', url, headers })).json(), { following: false, followerCount: 0 })
  assert.deepStrictEqual((await app.inject({ method: 'GET', url, headers })).json(), { following: false })
  await app.close()
})

test('follow rejects self and invalid UUID without database access', async () => {
  const { app, headers, calls } = await setup()
  assert.strictEqual((await app.inject({ method: 'PUT', url: `/api/users/${USER}/follow`, headers })).statusCode, 400)
  assert.strictEqual(calls.length, 0)
  assert.strictEqual((await app.inject({ method: 'PUT', url: '/api/users/nope/follow', headers })).statusCode, 400)
  assert.strictEqual(calls.length, 0)
  await app.close()
})

test('follow routes return 404 for an unknown target', async () => {
  const { app, headers } = await setup(false)
  const url = `/api/users/${TARGET}/follow`
  for (const method of ['PUT', 'DELETE', 'GET'] as const) {
    const response = await app.inject({ method, url, headers })
    assert.strictEqual(response.statusCode, 404)
    assert.deepStrictEqual(response.json(), { error: 'Not Found' })
  }
  await app.close()
})
