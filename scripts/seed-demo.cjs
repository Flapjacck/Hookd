#!/usr/bin/env node
const { makeToneWav } = require('./seed/wav.cjs')
const { users, tracks, follows, likes } = require('./seed/demo-data.cjs')
const { request, expectStatus, signupOrLogin, uploadTrack, listUserTracks } = require('./seed/api.cjs')

const PASSWORD = 'hookd-demo-2026'

async function main() {
  const health = await request('GET', '/api/health')
  if (health.status !== 200 || health.body?.status !== 'ok') {
    console.error('Start the stack first: docker compose up -d')
    process.exitCode = 1
    return
  }

  const accounts = new Map()
  for (const user of users) {
    const account = await signupOrLogin(user, PASSWORD)
    accounts.set(user.key, { ...user, ...account })
    const path = '/api/me'
    const result = await request('PATCH', path, { token: account.token, json: { bio: user.bio } })
    expectStatus(result, 'PATCH', path, [200])
  }

  const trackIds = new Map()
  const createdTracks = []
  let skipped = 0
  for (const track of tracks) {
    const owner = accounts.get(track.user)
    const existing = await listUserTracks(owner.id)
    const match = existing.find((item) => item.title === track.title)
    if (match) {
      trackIds.set(track.title, match.id)
      skipped++
      console.log(`Skipped: ${track.title}`)
      continue
    }
    const wav = makeToneWav({ notes: track.notes, seconds: 5, sampleRate: 22050 })
    const uploaded = await uploadTrack(owner.token, { ...track, wav })
    trackIds.set(track.title, uploaded.id)
    createdTracks.push(track)
    console.log(`Created: ${track.title}`)
  }

  let followsApplied = 0
  for (const [followerKey, followedKey] of follows) {
    const follower = accounts.get(followerKey)
    const followed = accounts.get(followedKey)
    const path = `/api/users/${followed.id}/follow`
    const result = await request('PUT', path, { token: follower.token })
    expectStatus(result, 'PUT', path, [200])
    followsApplied++
  }

  let likesApplied = 0
  for (const [userKey, title] of likes) {
    const user = accounts.get(userKey)
    const path = `/api/tracks/${trackIds.get(title)}/like`
    const result = await request('PUT', path, { token: user.token })
    expectStatus(result, 'PUT', path, [200])
    likesApplied++
  }

  let playsCounted = 0
  for (const track of createdTracks) {
    const count = tracks.find((item) => item.title === track.title).plays
    for (let i = 0; i < count; i++) {
      const path = `/api/tracks/${trackIds.get(track.title)}/play`
      const result = await request('POST', path)
      expectStatus(result, 'POST', path, [200])
      playsCounted++
    }
  }

  console.log('\nDemo seed complete')
  console.log(`Users: ${users.map((user) => user.email).join(', ')}`)
  console.log(`Demo password: ${PASSWORD}`)
  console.log(`Tracks: ${createdTracks.length} created, ${skipped} skipped`)
  console.log(`Follows applied: ${followsApplied}; likes applied: ${likesApplied}; plays counted: ${playsCounted}`)
  console.log('Log in as maya@example.com to see a following feed')
}

main().catch((error) => {
  console.error(`Seed failed: ${error.message}`)
  process.exitCode = 1
})
