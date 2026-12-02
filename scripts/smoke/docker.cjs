const { execSync } = require('node:child_process')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '../..')

function parseRows(output) {
  const trimmed = output.trim()
  if (!trimmed) return []
  let rows
  try {
    const parsed = JSON.parse(trimmed)
    rows = Array.isArray(parsed) ? parsed : [parsed]
  } catch {
    rows = trimmed.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line))
  }
  return rows
}

function composePs() {
  const output = execSync('docker compose ps --format json', {
    cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8',
  })
  return parseRows(output).map((row) => ({ service: row.Service || row.service, publishers: row.Publishers || row.publishers || [] }))
}

function publishedPorts() {
  const ports = new Map()
  for (const row of composePs()) {
    for (const publisher of row.publishers) {
      const port = Number(publisher.PublishedPort ?? publisher.publishedPort ?? 0)
      if (port) ports.set(`${row.service}:${port}`, { service: row.service, port })
    }
  }
  return [...ports.values()]
}

function backendCount() {
  const output = execSync('docker compose ps --status running --format json', {
    cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8',
  })
  return parseRows(output).filter((row) => (row.Service || row.service) === 'backend').length
}

function restartStack() {
  // Keep named volumes because they hold the user's database and audio.
  execSync('docker compose down', { cwd: ROOT, stdio: 'inherit' })
  execSync('docker compose up -d --wait', { cwd: ROOT, stdio: 'inherit' })
}

module.exports = { composePs, publishedPorts, backendCount, restartStack }
