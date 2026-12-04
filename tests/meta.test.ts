// TST-008 — the ≥90% coverage target is configured and wired into CI (validates REQ-101 AC3).
// WIRING SMOKE-TEST: this asserts config *text*, not enforcement behaviour — the behavioural
// guarantee is the real coverage run (CI fails below the threshold). Tightened per RVW-031.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('TST-008 coverage wiring (smoke)', () => {
  it('TST-008 vite.config.ts declares the statements threshold as 90', () => {
    // Anchored inside the thresholds block so `900` / `9000` do not match.
    expect(read('vite.config.ts')).toMatch(/thresholds:\s*\{[^}]*statements:\s*90\b/)
  })

  it('TST-008 CI runs the coverage script', () => {
    expect(read('.github/workflows/ci.yml')).toMatch(/npm run test:coverage/)
  })
})
