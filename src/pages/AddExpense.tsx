import { useState } from 'react'
import { useNavigate } from 'react-router'
import ExpenseForm from '../ExpenseForm'
import { isNearCapacity, loadExpenses, saveExpenses } from '../storage'
import type { ExpenseDraft } from '../expense'

export default function AddExpense() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const expenses = loadExpenses()

  // The id is created here, in the submit handler, not during render: StrictMode
  // renders twice in development, and only the handler runs once per submit.
  function handleAdd(draft: ExpenseDraft) {
    const expense = { ...draft, id: crypto.randomUUID() }
    const result = saveExpenses([...expenses, expense])

    // Over the cookie capacity: stay on the page and say so — never navigate
    // away pretending it saved (REQ-007 AC4 / SEC-003).
    if (!result.ok) {
      setError(result.message)
      return
    }

    navigate('/')
  }

  return (
    <main className="app">
      <h1>Add Expense</h1>
      {isNearCapacity(expenses) && (
        <p role="status">
          You are running out of space — delete some old expenses or the next one may not save.
        </p>
      )}
      {error !== null && <p role="alert">{error}</p>}
      <ExpenseForm onAdd={handleAdd} />
    </main>
  )
}
