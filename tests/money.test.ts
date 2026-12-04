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

  it('TST-004a returns a neutral placeholder for a non-finite amount (never throws)', () => {
    // Domain modules do not throw (design.md) — a non-finite value degrades (RVW-002/003).
    expect(formatAmount(Infinity)).toBe('—')
    expect(formatAmount(NaN)).toBe('—')
  })

  it('TST-004a formats a negative large amount and negative zero', () => {
    expect(formatAmount(-1e21)).toBe('-1000000000000000000000.00 €')
    expect(formatAmount(-5)).toBe('-5.00 €')
    expect(formatAmount(-0)).toBe('0.00 €')
  })

  it('TST-004a documents the ≥1e23 limit (shows the double exact value)', () => {
    // Accepted limit (RVW-028): |n| ≥ 1e23 is no longer an exact decimal, so the exact
    // double value is shown rather than the decimal that was entered.
    expect(formatAmount(1e23)).toBe('99999999999999991611392.00 €')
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

  it('TST-004b total equals the sum of the displayed rows (RVW-029)', () => {
    const subCent: ExpenseDraft[] = [
      { amount: 0.015, category: 'Food', date: '2026-11-01' },
      { amount: 0.004, category: 'Food', date: '2026-11-02' },
      { amount: 0.004, category: 'Food', date: '2026-11-03' },
    ]

    // 0.015 displays as '0.01 €'; the two 0.004 rows display as '0.00 €'. The total must equal
    // the sum of what is displayed (0.01), not the raw sum (0.023 → 0.02).
    expect(formatAmount(0.015)).toBe('0.01 €')
    expect(formatAmount(0.004)).toBe('0.00 €')
    expect(monthTotal(subCent, '2026-11')).toBe(0.01)
  })

  it('TST-004b keeps a large sum finite and exact-within-bound (RVW-005/026)', () => {
    const withinBound: ExpenseDraft[] = [{ amount: 12345.67, category: 'Food', date: '2026-11-01' }]
    expect(monthTotal(withinBound, '2026-11')).toBe(12345.67)

    // Beyond the bound (|total| > MAX_SAFE_INTEGER / 100) the raw sum is returned. This value
    // is chosen because cent-rounding WOULD change it (unconditional → …345.69, raw → …345.67),
    // so the test genuinely discriminates the guard from the old unconditional rounding.
    const beyond: ExpenseDraft[] = [
      { amount: Number('123456789012345.678'), category: 'Food', date: '2026-11-01' },
    ]
    expect(monthTotal(beyond, '2026-11')).toBe(Number('123456789012345.67'))

    const overflow: ExpenseDraft[] = [
      { amount: 1e308, category: 'Food', date: '2026-11-01' },
      { amount: 1e308, category: 'Food', date: '2026-11-02' },
    ]
    expect(Number.isFinite(monthTotal(overflow, '2026-11'))).toBe(false)
  })
})
