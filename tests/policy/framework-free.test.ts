// TST-009 — framework-free domain boundary (enforces DEC-007).
// The domain modules must not depend on React or on UI modules, so the core
// logic stays unit-testable without a DOM and can outlive the framework.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const DOMAIN_FILES = ['src/expense.ts', 'src/money.ts', 'src/storage.ts']

const FORBIDDEN = [
  /from\s+['"]react['"]/,
  /from\s+['"]react-dom['"]/,
  /from\s+['"][^'"]*ExpenseForm[^'"]*['"]/,
  /from\s+['"][^'"]*\/pages\/[^'"]*['"]/,
  /from\s+['"][^'"]*App['"]/,
]

describe('TST-009 framework-free domain boundary (DEC-007)', () => {
  it.each(DOMAIN_FILES)('%s imports neither React nor a UI module', (file) => {
    const source = readFileSync(resolve(process.cwd(), file), 'utf8')

    for (const pattern of FORBIDDEN) {
      expect(source, `${file} must not match ${pattern}`).not.toMatch(pattern)
    }
  })
})
