#!/usr/bin/env node
const { execSync } = require('node:child_process')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const live = process.argv.includes('--live')

function runStep(name, command, cwd = ROOT) {
  process.stdout.write(`\n▶ [VERIFY] ${name}... `)
  try {
    execSync(command, { cwd, stdio: 'inherit', env: process.env })
    console.log(`✅ ${name} passed.`)
    return true
  } catch (err) {
    console.error(`\n❌ ${name} failed!`)
    return false
  }
}

console.log('==============================================')
console.log('       Hookd Full Verification Suite          ')
console.log('==============================================')

let allPassed = true

// 1. File Length Limit Guard (<= 250 lines)
if (!runStep('File Length Limit (<= 250 lines)', 'node scripts/check-file-lengths.cjs', ROOT)) {
  allPassed = false
}

// 2. Backend TypeScript compilation
if (!runStep('Backend Type Check & Build', 'pnpm build', path.join(ROOT, 'backend'))) {
  allPassed = false
}

// 3. Backend Unit & Route Tests
if (!runStep('Backend Unit Tests', 'pnpm test', path.join(ROOT, 'backend'))) {
  allPassed = false
}

// 4. Frontend Linting (oxlint)
if (!runStep('Frontend Lint (oxlint)', 'pnpm lint', path.join(ROOT, 'frontend'))) {
  allPassed = false
}

// 5. Frontend Production Build
if (!runStep('Frontend Production Build', 'pnpm build', path.join(ROOT, 'frontend'))) {
  allPassed = false
}

// 6. Docker Compose Configuration Syntax Check
try {
  execSync('docker compose version', { stdio: 'ignore' })
  const fs = require('node:fs')
  const envPath = path.join(ROOT, '.env')
  const createdTempEnv = !fs.existsSync(envPath)
  if (createdTempEnv && fs.existsSync(path.join(ROOT, '.env.example'))) {
    fs.copyFileSync(path.join(ROOT, '.env.example'), envPath)
  }
  try {
    if (!runStep('Docker Compose Config Validation', 'docker compose config -q', ROOT)) {
      allPassed = false
    }
  } finally {
    if (createdTempEnv && fs.existsSync(envPath)) {
      fs.unlinkSync(envPath)
    }
  }
} catch {
  console.log('ℹ️ Docker not detected in local environment; skipping compose config check.')
}

if (live) {
  if (!runStep('Live Stack Checks', 'node scripts/smoke.cjs', ROOT)) allPassed = false
} else {
  console.log('ℹ️ Live stack checks skipped (run with --live against a running stack).')
}

console.log('\n==============================================')
if (allPassed) {
  console.log('🎉 ALL VERIFICATION CHECKS PASSED!')
  console.log('==============================================')
  process.exit(0)
} else {
  console.error('💥 VERIFICATION CHECKS FAILED. See errors above.')
  console.log('==============================================')
  process.exit(1)
}
