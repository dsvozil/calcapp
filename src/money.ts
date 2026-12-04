import type { ExpenseDraft } from './expense'

// Domain modules do not throw (design.md ▸ Interface Contracts): a non-finite
// amount degrades to a neutral placeholder instead of crashing the render
// (RVW-002 / RVW-003).
const UNFORMATTABLE = '—'

// `toFixed` switches to exponential notation for |amount| >= 1e21 (RVW-015):
// the branch is chosen from the magnitude, not from the formatted string.
const TO_FIXED_LIMIT = 1e21

export function formatAmount(amount: number): string {
  if (!Number.isFinite(amount)) return UNFORMATTABLE

  if (Math.abs(amount) < TO_FIXED_LIMIT) return `${amount.toFixed(2)} €`

  // The integer digits are printed exactly. For |amount| >= 1e23 the double is no longer an
  // exact decimal, so this shows the double's exact value (e.g. 1e23 → '99999999999999991611392.00 €'),
  // not the decimal that was typed. Documented, accepted limit (RVW-028) — see test-strategy.md.
  const sign = amount < 0 ? '-' : ''
  return `${sign}${BigInt(Math.trunc(Math.abs(amount))).toString()}.00 €`
}

export function monthTotal(expenses: readonly ExpenseDraft[], month: string): number {
  // Sum the *displayed* (cent-rounded) row values so the total is provably the sum of the
  // rows the user sees. Rounding each row with `toFixed(2)` matches how `formatAmount`
  // renders it, so a row and the total can never disagree (RVW-029). The sum is then
  // cent-rounded too — exactly within the safe-integer bound, raw beyond it (RVW-005).
  const total = expenses
    .filter((expense) => expense.date.slice(0, 7) === month)
    .reduce((sum, expense) => sum + Number(expense.amount.toFixed(2)), 0)

  const cents = Math.round(total * 100)
  return Number.isSafeInteger(cents) ? cents / 100 : total
}
