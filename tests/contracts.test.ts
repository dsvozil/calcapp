// TST-011 — domain interface contracts (verifies DESIGN): validateExpense is a total
// function and SaveResult is a discriminated union. RVW-001.
import { validateExpense } from '../src/expense'
import type { ExpenseInput } from '../src/expense'
import { saveExpenses } from '../src/storage'

const DRAFT = { amount: 1, category: 'Food' as const, date: '2026-01-01' }

describe('TST-011 domain contracts', () => {
  it('TST-011 validateExpense never throws and returns a discriminated result', () => {
    const inputs: ExpenseInput[] = [
      DRAFT,
      { amount: '42.5', category: 'Food', date: '2026-01-01' },
      { amount: Number.NaN, category: '', date: '' },
      { amount: Number.POSITIVE_INFINITY, category: 'Rent', date: ' ' },
    ]

    for (const input of inputs) {
      const result = validateExpense(input)
      expect(typeof result.ok).toBe('boolean')
      if (result.ok) expect(result.value).toBeDefined()
      else expect(typeof result.message).toBe('string')
    }
  })

  it('TST-011 saveExpenses returns a discriminated SaveResult on both branches', () => {
    expect(saveExpenses([DRAFT])).toEqual({ ok: true })

    const overCap = Array.from({ length: 1000 }, (_, i) => ({ ...DRAFT, id: `id-${i}` }))
    const fail = saveExpenses(overCap)
    expect(fail.ok).toBe(false)
    if (!fail.ok) expect(fail.reason).toBe('capacity')
  })
})
