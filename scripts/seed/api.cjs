const BASE_URL = process.env.SMOKE_BASE_URL || process.env.SEED_BASE_URL || 'http://localhost:8080'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function request(method, path, { token, json, form } = {}) {
  const headers = {}
  if (token) headers.authorization = `Bearer ${token}`
  if (json !== undefined) headers['content-type'] = 'application/json'
  const options = { method, headers }
  if (json !== undefined) options.body = JSON.stringify(json)
  if (form) options.body = form

  let response = await fetch(new URL(path, BASE_URL), options)
  if (response.status === 429) {
    // Wait out per-copy limits before the single allowed retry.
    await delay(61_000)
    response = await fetch(new URL(path, BASE_URL), options)
  }
  const text = await response.text()
  let body = null
  if (text) {
    try { body = JSON.parse(text) } catch { body = text }
  }
  return { status: response.status, body }
}

function expectStatus(result, method, path, expected) {
  if (!expected.includes(result.status)) {
    throw new Error(`${method} ${path} returned ${result.status}: ${JSON.stringify(result.body)}`)
  }
  return result.body
}

async function signupOrLogin(user, password) {
  const signupPath = '/api/auth/signup'
  const signup = await request('POST', signupPath, {
    json: { email: user.email, password, displayName: user.displayName },
  })
  if (signup.status === 201) {
    return { token: signup.body.accessToken, id: signup.body.user.id }
  }
  expectStatus(signup, 'POST', signupPath, [409])
  const loginPath = '/api/auth/login'
  const login = await request('POST', loginPath, {
    json: { email: user.email, password },
  })
  const body = expectStatus(login, 'POST', loginPath, [200])
  return { token: body.accessToken, id: body.user.id }
}

async function uploadTrack(token, { title, description, wav }) {
  const form = new FormData()
  form.append('title', title)
  form.append('description', description)
  form.append('file', new Blob([wav], { type: 'audio/wav' }), `${title}.wav`)
  const path = '/api/tracks'
  const result = await request('POST', path, { token, form })
  return expectStatus(result, 'POST', path, [201])
}

async function listUserTracks(userId) {
  const allTracks = []
  let before
  do {
    const query = new URLSearchParams({ limit: '50' })
    if (before) query.set('before', before)
    const path = `/api/users/${userId}/tracks?${query}`
    const result = await request('GET', path)
    const body = expectStatus(result, 'GET', path, [200])
    allTracks.push(...body.tracks)
    before = body.nextBefore
  } while (before)
  return allTracks
}

module.exports = { BASE_URL, request, expectStatus, signupOrLogin, uploadTrack, listUserTracks }
