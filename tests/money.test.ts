// TST-004a — formatAmount; TST-004b — monthTotal (validate REQ-004).
import type { ExpenseDraft } from '../src/expense'
import { formatAmount, monthTotal } from '../src/money'

describe('formatAmount', () => {
  it('formats an amount with two decimals and a euro sign', () => {
    expect(formatAmount(42.5)).toBe('42.50 €')
  })

  it('pads a whole number to two decimals', () => {
    expect(formatAmount(7)).toBe('7.00 €')
  })

  it('formats zero without a minus sign or extra decimals', () => {
    expect(formatAmount(0)).toBe('0.00 €')
  })

  it('uses a plain space, not a non-breaking one', () => {
    expect(formatAmount(42.5)).not.toMatch(/\u00a0|\u202f/)
  })

  it('TST-004a formats a very small amount', () => {
    expect(formatAmount(0.01)).toBe('0.01 €')
  })

  it.each([
    [0.005, '0.01 €'],
    [0.004, '0.00 €'],
  ])('TST-004a rounds %j to %s', (amount, expected) => {
    expect(formatAmount(amount)).toBe(expected)
  })

  it('TST-004a formats very large amounts without exponential notation', () => {
    expect(formatAmount(999_999_999.99)).toBe('999999999.99 €')
    expect(formatAmount(1e20)).toBe('100000000000000000000.00 €')
    // 1e21 is the point where `toFixed(2)` would return '1e+21' — must not leak through.
    expect(formatAmount(1e21)).toBe('1000000000000000000000.00 €')
  })

  it('TST-004a rejects a non-finite amount instead of printing "Infinity €"', () => {
    expect(() => formatAmount(Infinity)).toThrow(RangeError)
    expect(() => formatAmount(NaN)).toThrow(RangeError)
  })
})

describe('monthTotal', () => {
  const expenses: ExpenseDraft[] = [
    { amount: 42.5, category: 'Food', date: '2026-11-10' },
    { amount: 7.5, category: 'Transport', date: '2026-10-31' },
    { amount: 12, category: 'Leisure', date: '2026-11-02' },
  ]

  it('sums only the expenses of the given month', () => {
    expect(monthTotal(expenses, '2026-11')).toBe(54.5)
  })

  it('returns zero when no expense matches the month', () => {
    expect(monthTotal(expenses, '2026-12')).toBe(0)
  })

  it('returns zero for an empty list', () => {
    expect(monthTotal([], '2026-11')).toBe(0)
  })

  it('TST-004b rounds floating-point drift to cents', () => {
    const tiny: ExpenseDraft[] = [
      { amount: 0.1, category: 'Food', date: '2026-11-01' },
      { amount: 0.2, category: 'Food', date: '2026-11-02' },
    ]

    // 0.1 + 0.2 = 0.30000000000000004 raw — money is shown to two decimals.
    expect(monthTotal(tiny, '2026-11')).toBe(0.3)
  })

  it('TST-004b sums a large list (~1000 items) without precision loss', () => {
    const many: ExpenseDraft[] = Array.from({ length: 1000 }, (_, i) => ({
      amount: 0.01,
      category: 'Food',
      date: i % 2 === 0 ? '2026-11-01' : '2026-10-01',
    }))

    expect(monthTotal(many, '2026-11')).toBe(5)
  })
})
