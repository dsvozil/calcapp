// TST-007 — cookie persistence and load-time validation (validates REQ-007).
// TASK-008 migrates the store from localStorage to a browser cookie (DEC-005).
import type { ExpenseDraft } from '../src/expense'
import { loadExpenses, saveExpenses, STORAGE_KEY, MAX_COOKIE_BYTES } from '../src/storage'

const expenses: ExpenseDraft[] = [
  { amount: 42.5, category: 'Food', date: '2026-11-10' },
  { amount: 7.5, category: 'Transport', date: '2026-10-31' },
]

// Read the raw cookie value the way the storage layer writes it (encoded).
function rawCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? match[1] : null
}

// Write a raw cookie value directly, bypassing saveExpenses (to simulate corruption).
function setRawCookie(name: string, rawJson: string): void {
  document.cookie = `${name}=${encodeURIComponent(rawJson)}; Path=/`
}

describe('saveExpenses and loadExpenses (cookie-backed)', () => {
  // REQ-007 scenario 1 — round-trip.
  it('TST-007 loads exactly what was saved', () => {
    const result = saveExpenses(expenses)

    expect(result).toEqual({ ok: true })
    expect(loadExpenses()).toEqual(expenses)
  })

  it('TST-007 loads an empty list after saving an empty list', () => {
    saveExpenses(expenses)
    saveExpenses([])

    expect(loadExpenses()).toEqual([])
  })

  // REQ-007 scenario 2 — missing cookie.
  it('TST-007 returns an empty list when nothing was ever saved', () => {
    expect(loadExpenses()).toEqual([])
  })

  // REQ-007 scenario 2 — corrupt cookie value.
  it('TST-007 returns an empty list when the stored value is corrupt JSON', () => {
    setRawCookie(STORAGE_KEY, '{"amount": 42.5, "category":')

    expect(loadExpenses()).toEqual([])
  })

  it.each(['{}', '"hello"', 'null', '42', '{"expenses": []}'])(
    'TST-007 returns an empty list when the stored JSON is not a list (%s)',
    (raw) => {
      setRawCookie(STORAGE_KEY, raw)

      expect(loadExpenses()).toEqual([])
    },
  )

  // REQ-007 scenario 3 — invalid rows dropped on load.
  it('TST-007 drops stored entries it cannot render and keeps valid drafts', () => {
    setRawCookie(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
        { id: 'no-amount', category: 'Food', date: '2026-11-10' },
        { id: 'string-amount', amount: '42.5', category: 'Food', date: '2026-11-10' },
        { id: 'zero-amount', amount: 0, category: 'Food', date: '2026-11-10' },
        { id: 'unknown-category', amount: 1, category: 'Rent', date: '2026-11-01' },
        { id: 'blank-date', amount: 1, category: 'Food', date: ' ' },
        { id: '', amount: 1, category: 'Food', date: '2026-11-01' },
        { id: 42, amount: 1, category: 'Food', date: '2026-11-01' },
        null,
      ]),
    )

    expect(loadExpenses()).toEqual([
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ])
  })

  it('TST-007 keeps a valid draft that carries no id', () => {
    saveExpenses([{ amount: 7.5, category: 'Transport', date: '2026-10-31' }])

    expect(loadExpenses()).toEqual([{ amount: 7.5, category: 'Transport', date: '2026-10-31' }])
  })

  // RVW-001 regression — a non-string date must not throw out of loadExpenses.
  it('TST-007 drops rows whose date is not a string without throwing', () => {
    setRawCookie(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'ok', amount: 1, category: 'Food', date: '2026-01-01' },
        { id: 'numeric-date', amount: 5, category: 'Food', date: 20260101 },
        { id: 'missing-date', amount: 5, category: 'Food' },
        { id: 'null-date', amount: 5, category: 'Food', date: null },
      ]),
    )

    expect(() => loadExpenses()).not.toThrow()
    expect(loadExpenses()).toEqual([{ id: 'ok', amount: 1, category: 'Food', date: '2026-01-01' }])
  })

  // RVW-002 regression — a malformed percent-encoded cookie must yield [], not throw.
  it('TST-007 returns [] for a malformed percent-encoded cookie value', () => {
    document.cookie = `${STORAGE_KEY}=%E0%A4%A; Path=/`

    expect(() => loadExpenses()).not.toThrow()
    expect(loadExpenses()).toEqual([])
  })

  // Values with cookie-unsafe characters must survive the encode/decode round-trip.
  it('TST-007 round-trips values containing spaces, commas and quotes', () => {
    const tricky: ExpenseDraft[] = [
      { amount: 1, category: 'Other', date: '2026-01-01, "quoted"; spaced' },
    ]
    saveExpenses(tricky)

    expect(rawCookie(STORAGE_KEY)).not.toBeNull()
    expect(loadExpenses()).toEqual(tricky)
  })

  // RVW-045 — the guard is byte-driven; 1e9-scale amounts inflate the payload but a few still fit.
  it('TST-007 stores a few 1e9-scale amounts and round-trips them', () => {
    const big: ExpenseDraft[] = Array.from({ length: 3 }, () => ({
      amount: 1_000_000_000,
      category: 'Other',
      date: '2026-01-01',
    }))

    expect(saveExpenses(big).ok).toBe(true)
    expect(loadExpenses()).toEqual(big)
  })

  // REQ-007 scenario 4 — capacity guard (DEC-005 / RVW-001 / SEC-003).
  it('TST-007 refuses a payload over the cookie capacity and does not overwrite', () => {
    saveExpenses(expenses)

    // ~200 rows of JSON comfortably exceeds a 4 KB cookie.
    const huge = Array.from({ length: 200 }, (_, i) => ({
      id: `id-${i}`,
      amount: 1,
      category: 'Food' as const,
      date: '2026-01-01',
    }))

    const result = saveExpenses(huge)

    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.reason).toBe('capacity')
    // The previous value is untouched — no silent truncation.
    expect(loadExpenses()).toEqual(expenses)
  })

  // RVW-002 — one-shot migration from the legacy localStorage key.
  it('TST-007 migrates legacy localStorage data into the cookie once', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))

    expect(loadExpenses()).toEqual(expenses)
    // migrated into the cookie…
    expect(rawCookie(STORAGE_KEY)).not.toBeNull()
    // …and the legacy key is cleared afterwards.
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  // RVW-025 — the browser measures the whole Set-Cookie string; the guard must leave
  // room for the attribute suffix so a payload at the cap is not silently dropped.
  it('TST-007 reserves attribute headroom under the 4096-byte cookie limit', () => {
    const attributeSuffix = '; Path=/; SameSite=Strict; Max-Age=7776000; Secure'.length
    expect(MAX_COOKIE_BYTES + attributeSuffix).toBeLessThanOrEqual(4096)
  })

  // The capacity guard is byte-driven: a payload at the byte cap is accepted, one
  // byte over is refused. (RVW-010 — replaces a duplicate of the 200-row test.)
  it('TST-007 accepts a payload at the byte cap and refuses one just over it', () => {    const row = (i: number) => ({
      id: `id-${i}`,
      amount: 1,
      category: 'Food' as const,
      date: '2026-01-01',
    })
    const bytes = (n: number) => `calcapp.expenses=${encodeURIComponent(JSON.stringify(Array.from({ length: n }, (_, i) => row(i))))}`.length

    let n = 1
    while (bytes(n + 1) <= MAX_COOKIE_BYTES) n += 1

    expect(saveExpenses(Array.from({ length: n }, (_, i) => row(i))).ok).toBe(true)

    const refused = saveExpenses(Array.from({ length: n + 1 }, (_, i) => row(i)))
    expect(refused.ok).toBe(false)
    if (!refused.ok) expect(refused.reason).toBe('capacity')
  })
})
