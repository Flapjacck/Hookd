#!/usr/bin/env node
const fs = require('node:fs')
const path = require('node:path')

// Hard line limit for functional source code.
// Documentation files (.md, docs/) and configuration files are explicitly exempt.
const MAX_LINES = 250
const ROOT = path.resolve(__dirname, '..')

// Only audit functional application code
const TARGET_DIRS = [
  path.join(ROOT, 'backend', 'src'),
  path.join(ROOT, 'frontend', 'src'),
]

// Only check functional programming files
const FUNCTIONAL_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs'])
const EXCLUDED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'docs'])

let failed = false
let totalChecked = 0

function scan(dir) {
  if (!fs.existsSync(dir)) return
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) {
        scan(fullPath)
      }
    } else {
      const ext = path.extname(entry.name)
      if (FUNCTIONAL_EXTENSIONS.has(ext)) {
        totalChecked++
        const content = fs.readFileSync(fullPath, 'utf8')
        const lines = content.split('\n').length
        const relative = path.relative(ROOT, fullPath)
        if (lines > MAX_LINES) {
          console.error(`❌ [FAIL] ${relative} has ${lines} lines (maximum allowed: ${MAX_LINES})`)
          failed = true
        }
      }
    }
  }
}

console.log(`Auditing functional source code file lengths (max ${MAX_LINES} lines; docs exempt)...`)
for (const dir of TARGET_DIRS) {
  scan(dir)
}

if (failed) {
  console.error(`\nAudit failed: one or more functional source files exceed ${MAX_LINES} lines.`)
  process.exit(1)
} else {
  console.log(`✅ All ${totalChecked} functional source files are within the ${MAX_LINES}-line limit.`)
  process.exit(0)
}
