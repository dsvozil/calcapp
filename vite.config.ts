import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Node 25+ ships its own Web Storage: its empty `localStorage` hides jsdom's, so every test that
// touches localStorage fails. Turn Node's off for the tests (Node 20 does not know the option).
const nodeWebStorageOff = process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : []

// GSE-One works in a worktree dir (one folder per task): their tests are copies, not yours.
// Detect *exactly* whether this config runs inside a linked worktree — a worktree has `.git`
// as a FILE (a pointer), the main checkout has `.git` as a directory. Symlink- and
// path-independent, unlike a path-segment heuristic (RVW-009 / RVW-042).
const configDir = dirname(fileURLToPath(import.meta.url))

function isWorktree(dir: string): boolean {
  try {
    return statSync(join(dir, '.git')).isFile()
  } catch {
    return false
  }
}

// The worktree dir name is configurable (.gse/config.yaml → git.worktree_dir); read it rather
// than hardcoding `.worktrees` (RVW-042).
function worktreeDir(): string {
  try {
    const cfg = readFileSync(join(configDir, '.gse/config.yaml'), 'utf8')
    const match = cfg.match(/^\s*worktree_dir:\s*(\S+)/m)
    return match ? match[1].replace(/^["']|["']$/g, '') : '.worktrees'
  } catch {
    return '.worktrees'
  }
}

const notYourCode = [
  ...configDefaults.exclude,
  ...(isWorktree(configDir) ? [] : [`${worktreeDir()}/**`]),
  '.gse-sandbox/**',
]

export default defineConfig({
  plugins: [react()],
  // `npm start` / `npm run preview` serve the built app (dist/) on $PORT (default 3000)
  preview: {
    port: Number(process.env.PORT) || 3000,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    css: true,
    execArgv: nodeWebStorageOff,
    exclude: notYourCode,
    coverage: {
      exclude: notYourCode,
      // REQ-101 AC2: include every source file (imported or not) so the table has no gap.
      // `main.tsx` is the Vite bootstrap and legitimately shows 0% (RVW-024).
      include: ['src/**/*.{ts,tsx}'],
      // REQ-101: enforce the ≥90% statements target in CI (was reported only — RQ-001 / DEC-004).
      thresholds: { statements: 90 },
      // Show every src/ file in the text table (REQ-101 AC2) AND keep machine-readable
      // reports for CI tooling (RVW-018 / RVW-043).
      reporter: [['text', { skipFull: false }], 'json', 'html'],
    },
  },
})
