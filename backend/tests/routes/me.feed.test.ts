import assert from 'node:assert'
import { before, test } from 'node:test'
import Fastify from 'fastify'
import authPlugin from '../../src/plugins/auth.js'
import followingFeed from '../../src/routes/me/feed.js'

const USER = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
const FOLLOWED = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'
const OTHER = 'cccccccc-cccc-cccc-cccc-cccccccccccc'
const TRACK_IDS = [
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
]

before(() => {
  process.env.JWT_SECRET = 'test-jwt-secret-at-least-32-characters-long-for-unit-tests'
})

function track(id: string, ownerId: string) {
  return {
    id,
    owner_id: ownerId,
    title: `Track ${id[0]}`,
    description: 'Description',
    object_key: `tracks/${id}`,
    content_type: 'audio/mpeg',
    size_bytes: '42',
    play_count: '3',
    like_count: '0',
    created_at: new Date(`2025-01-0${id[0]}T00:00:00Z`),
    updated_at: new Date('2025-01-10T00:00:00Z'),
    owner_display_name: ownerId === FOLLOWED ? 'Followed' : 'Other',
  }
}

type QueryCall = { text: string; params?: unknown[] }

async function setup(options: { rows?: ReturnType<typeof track>[]; cursorExists?: boolean } = {}) {
  const calls: QueryCall[] = []
  const rows = options.rows ?? [track(TRACK_IDS[0], FOLLOWED), track(TRACK_IDS[1], OTHER)]
  const db = {
    query: async (text: string, params?: unknown[]) => {
      calls.push({ text, params })
      if (text === 'SELECT id FROM tracks WHERE id = $1') {
        return { rows: options.cursorExists === false ? [] : [{ id: params?.[0] }] }
      }
      if (text.includes('FROM tracks t JOIN users')) {
        return {
          rows: rows
            .filter((row) => row.owner_id === FOLLOWED)
            .sort((a, b) => b.created_at.getTime() - a.created_at.getTime() || b.id.localeCompare(a.id))
            .slice(0, Number(params?.at(-1))),
        }
      }
      return { rows: [] }
    },
  }
  const app = Fastify({ logger: false })
  await app.register(authPlugin)
  app.decorate('db', db as never)
  await app.register(followingFeed)
  const headers = { authorization: `Bearer ${app.jwt.sign({ sub: USER, role: 'user' })}` }
  return { app, calls, headers }
}

test('GET /api/me/feed requires authentication', async () => {
  const { app } = await setup()
  assert.strictEqual((await app.inject({ method: 'GET', url: '/api/me/feed' })).statusCode, 401)
  await app.close()
})

test('GET /api/me/feed returns newest followed tracks and uses the follower id', async () => {
  const { app, calls, headers } = await setup()
  const response = await app.inject({ method: 'GET', url: '/api/me/feed', headers })
  assert.strictEqual(response.statusCode, 200)
  assert.deepStrictEqual(response.json().tracks.map((item: { id: string }) => item.id), [TRACK_IDS[0]])
  const listQuery = calls.at(-1)
  assert.ok(listQuery?.text.includes('t.owner_id IN (SELECT followee_id FROM follows WHERE follower_id = $1)'))
  assert.ok(listQuery?.text.includes('ORDER BY t.created_at DESC, t.id DESC'))
  assert.deepStrictEqual(listQuery?.params, [USER, 21])
  await app.close()
})

test('GET /api/me/feed pages, handles no followed tracks, and rejects unknown cursors', async () => {
  const paged = await setup({ rows: [track(TRACK_IDS[0], FOLLOWED), track(TRACK_IDS[1], FOLLOWED)] })
  const first = await paged.app.inject({ method: 'GET', url: '/api/me/feed?limit=1', headers: paged.headers })
  assert.strictEqual(first.statusCode, 200)
  assert.strictEqual(first.json().tracks[0].id, TRACK_IDS[1])
  assert.strictEqual(first.json().nextBefore, TRACK_IDS[1])
  const second = await paged.app.inject({ method: 'GET', url: `/api/me/feed?limit=1&before=${TRACK_IDS[1]}`, headers: paged.headers })
  assert.strictEqual(second.statusCode, 200)
  assert.deepStrictEqual(paged.calls.slice(-2).map((call) => call.params), [[TRACK_IDS[1]], [USER, TRACK_IDS[1], 2]])
  await paged.app.close()

  const empty = await setup({ rows: [] })
  const emptyResponse = await empty.app.inject({ method: 'GET', url: '/api/me/feed', headers: empty.headers })
  assert.deepStrictEqual(emptyResponse.json(), { tracks: [], nextBefore: null })
  await empty.app.close()

  const unknown = await setup({ cursorExists: false })
  const badCursor = await unknown.app.inject({ method: 'GET', url: `/api/me/feed?before=${TRACK_IDS[1]}`, headers: unknown.headers })
  assert.strictEqual(badCursor.statusCode, 400)
  assert.deepStrictEqual(badCursor.json(), { error: 'Bad Request' })
  await unknown.app.close()
})
