const { BASE_URL, request, expectStatus, uploadTrack } = require('../seed/api.cjs')
const { makeToneWav } = require('../seed/wav.cjs')
const { publishedPorts, backendCount, restartStack } = require('./docker.cjs')

async function safeCheck(run) {
  try { return await run() } catch (error) {
    return { ok: false, detail: error.message || String(error) }
  }
}

async function checkHealth() {
  return safeCheck(async () => {
    const result = await request('GET', '/api/health')
    const body = result.body
    const ok = result.status === 200 && body?.status === 'ok' && body.db === 'ok' && body.storage === 'ok'
    return { ok, detail: ok ? 'db ok, storage ok' : `health returned ${result.status}: ${JSON.stringify(body)}` }
  })
}

async function checkPorts() {
  return safeCheck(async () => {
    const ports = publishedPorts()
    const found = ports.map(({ service, port }) => `${service}:${port}`).join(', ') || 'none'
    const ok = ports.length === 1 && ports[0].service === 'frontend' && ports[0].port === 8080
    return { ok, detail: ok ? 'only frontend:8080 published' : `published: ${found}` }
  })
}

async function checkReplicas() {
  return safeCheck(async () => {
    const count = backendCount()
    const instances = new Set()
    for (let attempt = 0; attempt < 12 && instances.size < 2; attempt++) {
      const result = await request('GET', '/api/health')
      if (result.status === 200 && result.body?.instance) instances.add(result.body.instance)
    }
    const ok = count === 2 && instances.size === 2
    const detail = ok ? '2 copies answered' : `only ${instances.size} instance${instances.size === 1 ? '' : 's'} answered (running containers: ${count})`
    return { ok, detail }
  })
}

async function checkEndToEnd(ctx) {
  return safeCheck(async () => {
    const id = Date.now().toString(36)
    const user = { email: `smoke-${id}@example.com`, displayName: `Smoke ${id}` }
    const password = `smoke-check-${id}`
    // Accounts remain because the API has no delete-account route.
    const signupPath = '/api/auth/signup'
    const signup = await request('POST', signupPath, {
      json: { email: user.email, password, displayName: user.displayName },
    })
    const account = expectStatus(signup, 'POST', signupPath, [201])
    ctx.token = account.accessToken
    const wav = makeToneWav({ notes: [440], seconds: 2, sampleRate: 22050 })
    const track = await uploadTrack(ctx.token, { title: `Smoke check ${id}`, description: 'Live verification', wav })
    ctx.trackId = track.id
    const streamUrl = new URL(`/api/tracks/${ctx.trackId}/stream`, BASE_URL)
    const streamed = await fetch(streamUrl, { headers: { Range: 'bytes=0-99' } })
    const bytes = Buffer.from(await streamed.arrayBuffer())
    if (streamed.status !== 206 || !streamed.headers.has('content-range') || bytes.length !== 100) {
      throw new Error(`Range stream returned ${streamed.status}, ${bytes.length} bytes`)
    }
    ctx.firstBytes = bytes
    const likePath = `/api/tracks/${ctx.trackId}/like`
    const like = expectStatus(await request('PUT', likePath, { token: ctx.token }), 'PUT', likePath, [200])
    if (like.liked !== true || like.likeCount !== 1) throw new Error('like response did not show liked: true, likeCount: 1')
    const searchPath = `/api/search?${new URLSearchParams({ q: id })}`
    const search = expectStatus(await request('GET', searchPath), 'GET', '/api/search', [200])
    if (!search.tracks?.some((item) => item.id === ctx.trackId)) throw new Error('search did not return the uploaded track')
    return { ok: true, detail: 'signup, upload, stream 206, like, search ok' }
  })
}

async function checkPersistence(ctx) {
  return safeCheck(async () => {
    restartStack()
    const deadline = Date.now() + 60_000
    let healthy = false
    while (Date.now() < deadline) {
      const result = await request('GET', '/api/health')
      if (result.status === 200 && result.body?.status === 'ok' && result.body.db === 'ok' && result.body.storage === 'ok') {
        healthy = true
        break
      }
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }
    if (!healthy) throw new Error('stack did not become healthy within 60s')
    const path = `/api/tracks/${ctx.trackId}`
    const track = expectStatus(await request('GET', path), 'GET', path, [200])
    if (track.likeCount !== 1) throw new Error(`track likeCount was ${track.likeCount}`)
    const response = await fetch(new URL(`${path}/stream`, BASE_URL), { headers: { Range: 'bytes=0-99' } })
    const bytes = Buffer.from(await response.arrayBuffer())
    if (response.status !== 206 || !bytes.equals(ctx.firstBytes)) throw new Error('audio Range bytes changed after restart')
    return { ok: true, detail: 'track, like and audio survived down/up' }
  })
}

async function cleanup(ctx) {
  return safeCheck(async () => {
    if (!ctx.trackId || !ctx.token) return { ok: true, detail: 'no track to delete' }
    const path = `/api/tracks/${ctx.trackId}`
    expectStatus(await request('DELETE', path, { token: ctx.token }), 'DELETE', path, [204])
    return { ok: true, detail: 'test track deleted' }
  })
}

module.exports = { checkHealth, checkPorts, checkReplicas, checkEndToEnd, checkPersistence, cleanup }
