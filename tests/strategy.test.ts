// TST-012 — test-strategy fidelity (validates REQ-102).
// Parses the sprint-2 strategy and asserts every declared TST is backed by a test.
// This automates the previously manual "deterministic TST-implementation check" (RVW-026).
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(process.cwd())
const STRATEGY = join(ROOT, 'docs/sprints/sprint-02/test-strategy.md')

function testSources(dir: string): string {
  return readdirSync(dir)
    .flatMap((entry) => {
      const full = join(dir, entry)
      if (statSync(full).isDirectory()) return testSources(full)
      return /\.tsx?$/.test(entry) ? [readFileSync(full, 'utf8')] : []
    })
    .join('\n')
}

const strategy = readFileSync(STRATEGY, 'utf8')
// Every TST id named in a "### TST-…" heading (headings may list several ids).
const declared = [...strategy.matchAll(/^### (TST-.*)$/gm)].flatMap((m) =>
  [...m[1].matchAll(/TST-\d+[a-z]?/g)].map((x) => x[0]),
)
const tests = testSources(join(ROOT, 'tests'))

describe('TST-012 test-strategy fidelity (REQ-102)', () => {
  it('TST-012 the strategy declares at least one TST', () => {
    expect(declared.length).toBeGreaterThan(0)
  })

  it.each(declared)('TST-012 %s is referenced by a test', (id) => {
    expect(tests).toContain(id)
  })
})
