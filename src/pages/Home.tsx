import { useState } from 'react'
import { formatAmount, monthTotal } from '../money'
import { isNearCapacity, loadExpenses, saveExpenses } from '../storage'
import type { Expense } from '../storage'

// "This month" is the current calendar month in local time, matching the dates
// read from the date input.
function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// Cap the rendered rows so a very large migrated list (localStorage ≈5 MB) cannot freeze
// the first paint. The total still covers every row (RVW-038).
const RENDER_LIMIT = 200

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses())
  const [saveError, setSaveError] = useState<string | null>(null)
  const total = monthTotal(expenses, currentMonth())
  const newestFirst = [...expenses].sort((a, b) => b.date.localeCompare(a.date))

  function handleDelete(id: string | undefined) {
    // A stored row without an id cannot be told apart from another one, so there
    // is nothing safe to delete.
    if (id === undefined) return
    if (!window.confirm('Delete this expense?')) return

    const remaining = expenses.filter((expense) => expense.id !== id)
    // Honour the write: a migrated list can already exceed the cookie cap, so the delete
    // may not persist. Only update the UI when the save succeeded (RVW-040).
    const result = saveExpenses(remaining)
    if (!result.ok) {
      setSaveError(result.message)
      return
    }
    setSaveError(null)
    setExpenses(remaining)
  }

  return (
    <main className="app">
      <h1>CalcApp</h1>
      {isNearCapacity(expenses) && (
        <p role="status">
          You are running out of space — delete some old expenses or the next one may not save.
        </p>
      )}
      {Number.isFinite(total) ? (
        <p>Total: {formatAmount(total)}</p>
      ) : (
        <p>
          Total unavailable — the amount is too large to display <span aria-hidden="true">(—)</span>
        </p>
      )}
      {saveError && <p role="alert">{saveError}</p>}
      {expenses.length === 0 ? (
        <p>No expenses yet</p>
      ) : (
        <>
          {newestFirst.length > RENDER_LIMIT && (
            <p>
              Showing the newest {RENDER_LIMIT} of {newestFirst.length} expenses.
            </p>
          )}
          <ul>
            {newestFirst.slice(0, RENDER_LIMIT).map((expense, index) => {
              const key = expense.id ?? index
              return (
                <li key={key}>
                  <span id={`expense-${key}`}>
                    {formatAmount(expense.amount)} — {expense.category} — {expense.date}
                  </span>{' '}
                  <button
                    type="button"
                    aria-labelledby={`delete-${key} expense-${key}`}
                    onClick={() => handleDelete(expense.id)}
                  >
                    <span id={`delete-${key}`}>Delete</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </main>
  )
}
