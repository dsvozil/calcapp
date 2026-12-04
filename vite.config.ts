import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { dirname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// Node 25+ ships its own Web Storage: its empty `localStorage` hides jsdom's, so every test that
// touches localStorage fails. Turn Node's off for the tests (Node 20 does not know the option).
const nodeWebStorageOff = process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : []

// GSE-One works in `.worktrees/` (one folder per task): their tests are copies, not yours.
// But when this config itself runs *inside* a worktree, its own sources live under
// `.worktrees/` too, so only exclude that directory when we are not the worktree. Detect it
// from the config's own location, not the cwd (which a `--root` or IDE runner can change) — RVW-009.
const configDir = dirname(fileURLToPath(import.meta.url))
const inWorktree = configDir.split(sep).includes('.worktrees')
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
      // REQ-101 AC2: include every source file (imported or not) so the table has no gap.
      // `main.tsx` is the Vite bootstrap and legitimately shows 0% (RVW-024).
      include: ['src/**/*.{ts,tsx}'],
      // REQ-101: enforce the ≥90% statements target in CI (was reported only — RQ-001 / DEC-004).
      thresholds: { statements: 90 },
      // Show every src/ file in the text table so REQ-101 AC2 ("no src/ file absent
      // from the table") is verifiable from the run output (RVW-018).
      reporter: [['text', { skipFull: false }]],
    },
  },
})
