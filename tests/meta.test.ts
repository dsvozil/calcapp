// TST-008 — the ≥90% coverage target is configured and enforced in CI (validates REQ-101 AC3).
// The target is a config/CI property, so this meta-test asserts the wiring rather than a runtime path. RVW-001.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8')

describe('TST-008 coverage enforcement', () => {
  it('TST-008 vite.config.ts sets a >=90% statement threshold', () => {
    expect(read('vite.config.ts')).toMatch(/statements:\s*90/)
  })

  it('TST-008 CI runs the coverage script', () => {
    expect(read('.github/workflows/ci.yml')).toMatch(/npm run test:coverage/)
  })
})
