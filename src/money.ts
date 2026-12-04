import type { ExpenseDraft } from './expense'

export function formatAmount(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatAmount expects a finite amount (received ${amount})`)
  }

  const fixed = amount.toFixed(2)
  // `toFixed` switches to exponential notation for |amount| >= 1e21. Such values
  // carry no fractional part, so format the integer digits exactly instead.
  if (!/[eE]/.test(fixed)) return `${fixed} €`

  const sign = amount < 0 ? '-' : ''
  return `${sign}${BigInt(Math.trunc(Math.abs(amount))).toString()}.00 €`
}

export function monthTotal(expenses: readonly ExpenseDraft[], month: string): number {
  const total = expenses
    .filter((expense) => expense.date.slice(0, 7) === month)
    .reduce((sum, expense) => sum + expense.amount, 0)
  // Adding floats drifts (0.1 + 0.2 = 0.30000000000000004). Money is shown to
  // two decimals, so round the total to cents.
  return Math.round(total * 100) / 100
}
