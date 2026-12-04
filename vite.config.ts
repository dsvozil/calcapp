import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { sep } from 'node:path'

// Node 25+ ships its own Web Storage: its empty `localStorage` hides jsdom's, so every test that
// touches localStorage fails. Turn Node's off for the tests (Node 20 does not know the option).
const nodeWebStorageOff = process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : []

// GSE-One works in `.worktrees/` (one folder per task): their tests are copies, not yours.
// But when this config itself runs *inside* a worktree, its own sources also live under
// `.worktrees/` — so only exclude that directory when we are not the worktree.
const inWorktree = process.cwd().split(sep).includes('.worktrees')
const notYourCode = [
  ...configDefaults.exclude,
  ...(inWorktree ? [] : ['.worktrees/**']),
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
      // REQ-101: enforce the ≥90% statements target in CI (was reported only — RQ-001 / DEC-004).
      thresholds: { statements: 90 },
    },
  },
})
