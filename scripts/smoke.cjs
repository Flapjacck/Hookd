#!/usr/bin/env node
const {
  checkHealth, checkPorts, checkReplicas, checkEndToEnd, checkPersistence, cleanup,
} = require('./smoke/checks.cjs')

const noRestart = process.argv.includes('--no-restart')
const ctx = {}
let passed = 0
let failed = 0
let skipped = 0

function print(name, result) {
  const status = result.status || (result.ok ? 'PASS' : 'FAIL')
  if (status === 'PASS') passed++
  else if (status === 'FAIL') failed++
  else skipped++
  console.log(`${status}  ${name.padEnd(14)} ${result.detail}`)
}

async function main() {
  const health = await checkHealth()
  print('health', health)
  if (!health.ok) {
    console.error('Start the stack first: docker compose up -d --build')
    console.log(`${passed} passed, ${failed} failed, ${skipped} skipped`)
    process.exitCode = 1
    return
  }

  print('ports', await checkPorts())
  print('replicas', await checkReplicas())
  const endToEnd = await checkEndToEnd(ctx)
  print('end to end', endToEnd)

  if (noRestart) {
    print('persistence', { status: 'SKIP', detail: '--no-restart' })
  } else if (!ctx.trackId) {
    print('persistence', { status: 'SKIP', detail: 'end-to-end did not create a track' })
  } else if (!ctx.firstBytes) {
    print('persistence', { status: 'SKIP', detail: 'Range bytes were not captured' })
  } else {
    print('persistence', await checkPersistence(ctx))
  }
  print('cleanup', await cleanup(ctx))
  console.log(`${passed} passed, ${failed} failed, ${skipped} skipped`)
  if (failed) process.exitCode = 1
}

main().catch((error) => {
  console.error(error.message || String(error))
  process.exitCode = 1
})
