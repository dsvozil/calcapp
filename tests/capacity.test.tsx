// TST-007b — capacity warning UI (validates REQ-007 AC4).
// RVW-005: the near-capacity banner and the save-failure alert must render.
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import type { ExpenseDraft } from '../src/expense'
import { isNearCapacity, saveExpenses, MAX_COOKIE_BYTES } from '../src/storage'

const ROW: ExpenseDraft = { amount: 1, category: 'Other', date: '2026-01-01' }

// Same byte accounting the storage layer uses, so we can pin the payload.
function payloadBytes(list: ExpenseDraft[]): number {
  return `calcapp.expenses=${encodeURIComponent(JSON.stringify(list))}`.length
}

function fillTo(maxBytes: number): ExpenseDraft[] {
  const list: ExpenseDraft[] = []
  while (payloadBytes([...list, ROW]) <= maxBytes) list.push(ROW)
  return list
}

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

function submitExpense() {
  fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '1' } })
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Food' } })
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: '2026-01-01' } })
  fireEvent.click(screen.getByRole('button', { name: 'Add' }))
}

describe('capacity warning (REQ-007 AC4)', () => {
  it('TST-007b shows the advisory banner on /add when near capacity', () => {
    const seeded = fillTo(3800)
    expect(isNearCapacity(seeded)).toBe(true)
    saveExpenses(seeded)

    renderAt('/add')

    expect(screen.getByRole('status')).toHaveTextContent(/running out of space/i)
  })

  it('TST-007b shows the advisory banner on the dashboard when near capacity', () => {
    saveExpenses(fillTo(3800))

    renderAt('/')

    expect(screen.getByRole('status')).toHaveTextContent(/running out of space/i)
  })

  it('TST-007b shows no banner for a small payload', () => {
    saveExpenses([ROW])

    renderAt('/add')

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('TST-007b stays on /add and shows an alert when the save would exceed capacity', () => {
    // Fill to the guard's cap, so adding one more row trips it (RVW-025 — cap is no longer 4096).
    saveExpenses(fillTo(MAX_COOKIE_BYTES))

    renderAt('/add')
    submitExpense()

    // Not navigated away — the failure is surfaced, not swallowed.
    expect(screen.getByRole('heading', { name: 'Add Expense' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/almost full/i)
    // Focus moves to the alert so a keyboard/screen-reader user lands on it (RVW-052).
    expect(screen.getByRole('alert')).toHaveFocus()
  })
})
