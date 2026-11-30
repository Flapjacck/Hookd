import assert from 'node:assert'
import { test } from 'node:test'
import Fastify from 'fastify'
import { escapeLike } from '../../src/lib/track-pages.js'
import search from '../../src/routes/search/tracks.js'

const IDS = [
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
]

function track(id: string) {
  return {
    id, owner_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', title: 'lofi',
    description: '', object_key: `tracks/${id}`, content_type: 'audio/mpeg',
    size_bytes: '10', play_count: '0', like_count: '0',
    created_at: new Date('2025-01-01T00:00:00Z'),
    updated_at: new Date('2025-01-01T00:00:00Z'), owner_display_name: 'Uploader',
  }
}

function setup(options: { rows?: ReturnType<typeof track>[]; cursorExists?: boolean } = {}) {
  const calls: { text: string; params?: unknown[] }[] = []
  const fastify = Fastify({ logger: false })
  fastify.decorate('db', { query: async (text: string, params?: unknown[]) => {
    calls.push({ text, params })
    return text === 'SELECT id FROM tracks WHERE id = $1'
      ? { rows: options.cursorExists === false ? [] : [{ id: params?.[0] }] }
      : { rows: options.rows ?? IDS.map(track) }
  } } as never)
  fastify.register(search)
  return { fastify, calls }
}

test('escapeLike escapes backslash, percent, and underscore', () => {
  assert.strictEqual(escapeLike('100%_\\'), '100\\%\\_\\\\')
})

test('search matches title and uploader case-insensitively with literal wildcards', async () => {
  const app = setup()
  const title = await app.fastify.inject({ url: '/api/search?q=lofi' })
  assert.strictEqual(title.statusCode, 200)
  const sql = app.calls[0].text
  assert.match(sql, /t\.title ILIKE \$1 ESCAPE '\\'/)
  assert.match(sql, /u\.display_name ILIKE \$1 ESCAPE '\\'/)
  assert.ok(sql.includes('ILIKE'))
  assert.ok(!sql.replaceAll('ILIKE', '').includes('LIKE $1'))
  assert.deepStrictEqual(app.calls[0].params, ['%lofi%', 21])
  const literal = await app.fastify.inject({ url: '/api/search?q=100%25_%5C' })
  assert.strictEqual(literal.statusCode, 200)
  assert.deepStrictEqual(app.calls.at(-1)?.params, ['%100\\%\\_\\\\%', 21])
  await app.fastify.close()
})

test('search trims q, pages results, and supports anonymous requests', async () => {
  const app = setup()
  const response = await app.fastify.inject({ url: `/api/search?q=%20%20ab%20&limit=1&before=${IDS[0]}` })
  assert.strictEqual(response.statusCode, 200)
  assert.deepStrictEqual(response.json().nextBefore, IDS[0])
  assert.deepStrictEqual(app.calls[0].params, [IDS[0]])
  assert.deepStrictEqual(app.calls[1].params, ['%ab%', IDS[0], 2])
  const unknown = setup({ cursorExists: false })
  assert.strictEqual((await unknown.fastify.inject({ url: `/api/search?q=ab&before=${IDS[0]}` })).statusCode, 400)
  await app.fastify.close()
  await unknown.fastify.close()
})

test('search rejects invalid q before querying and returns an empty page', async () => {
  for (const url of ['/api/search', '/api/search?q=a', '/api/search?q=%20%20', `/api/search?q=${'a'.repeat(101)}`]) {
    const app = setup()
    assert.strictEqual((await app.fastify.inject({ url })).statusCode, 400)
    assert.strictEqual(app.calls.length, 0)
    await app.fastify.close()
  }
  const empty = setup({ rows: [] })
  const response = await empty.fastify.inject({ url: '/api/search?q=ab' })
  assert.strictEqual(response.statusCode, 200)
  assert.deepStrictEqual(response.json(), { tracks: [], nextBefore: null })
  await empty.fastify.close()
})
