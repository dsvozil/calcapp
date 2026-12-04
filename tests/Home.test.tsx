// TST-004c / TST-005 / TST-006 — dashboard list, total, empty state, delete (validate REQ-004/005/006).
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from '../src/App'
import type { ExpenseDraft } from '../src/expense'
import { loadExpenses, saveExpenses, STORAGE_KEY } from '../src/storage'

// Stored expenses carry the id added by the add flow; the list needs it as a key.
type StoredExpense = ExpenseDraft & { id: string }

function renderDashboard() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

describe('TST-004c/005/006 dashboard', () => {
  beforeEach(() => {
    // Freeze the clock so "this month" is always November 2026.
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-10T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('TST-004c lists every expense newest first and totals the current month', () => {
    const stored: StoredExpense[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)

    renderDashboard()

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('42.50 €')
    expect(items[0]).toHaveTextContent('Food')
    expect(items[0]).toHaveTextContent('2026-11-10')
    expect(items[1]).toHaveTextContent('7.50 €')
    expect(items[1]).toHaveTextContent('Transport')
    expect(items[1]).toHaveTextContent('2026-10-05')

    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
  })

  it('TST-005 says there is nothing to show and totals 0.00 € when there are no expenses', () => {
    renderDashboard()

    expect(screen.getByText('No expenses yet')).toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
  })

  it('TST-006 deletes only the confirmed expense from the list, the total and storage', () => {
    const stored: StoredExpense[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(screen.getByRole('button', { name: /Delete.*Food/ }))

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Transport')
    expect(screen.queryByText(/Food/)).not.toBeInTheDocument()
    expect(screen.getByText('Total: 0.00 €')).toBeInTheDocument()
    expect(loadExpenses()).toEqual([stored[0]])
  })

  it('TST-006 keeps the list, the total and storage when the deletion is not confirmed', () => {
    const stored: StoredExpense[] = [
      { id: 'transport', amount: 7.5, category: 'Transport', date: '2026-10-05' },
      { id: 'food', amount: 42.5, category: 'Food', date: '2026-11-10' },
    ]
    saveExpenses(stored)
    vi.spyOn(window, 'confirm').mockReturnValue(false)

    renderDashboard()

    fireEvent.click(screen.getByRole('button', { name: /Delete.*Food/ }))

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Total: 42.50 €')).toBeInTheDocument()
    expect(loadExpenses()).toEqual(stored)
  })

  // RVW-011 / RVW-023 — a large list IS renderable via the legacy localStorage migration
  // path, which returns the full list even when the cookie write is refused (DEC-008 risk
  // area). 200 rows is ~7× the ≈27-row cookie cap and stays well inside the coverage timeout.
  it('TST-004c renders a large list migrated from legacy localStorage', () => {
    const legacy = Array.from({ length: 200 }, (_, i) => ({
      id: `id-${i}`,
      amount: 1,
      category: 'Food',
      date: '2026-11-01',
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy))

    renderDashboard()

    expect(screen.getAllByRole('listitem')).toHaveLength(200)
    expect(screen.getByText('Total: 200.00 €')).toBeInTheDocument()

    // The cookie write is refused (200 rows exceed the cap) and the legacy key is retained,
    // so the migration repeats on every load — the hazard the test exists to document (RVW-046).
    expect(document.cookie).not.toContain(STORAGE_KEY)
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
  })

  it('TST-004c shows a legible total when the sum overflows (RVW-030)', () => {
    const huge: StoredExpense[] = [
      { id: 'a', amount: 1e308, category: 'Food', date: '2026-11-01' },
      { id: 'b', amount: 1e308, category: 'Food', date: '2026-11-02' },
    ]
    saveExpenses(huge)

    renderDashboard()

    // The bare '—' is replaced by a legible, announced message.
    expect(screen.getByText(/Total unavailable/)).toBeInTheDocument()
    expect(screen.queryByText(/Total: —/)).not.toBeInTheDocument()
  })

  it('TST-006 keeps the row and warns when a delete cannot persist (RVW-040)', () => {
    // A migrated list over the cookie cap: a delete cannot be written back.
    const many = Array.from({ length: 250 }, (_, i) => ({
      id: `id-${i}`,
      amount: 1,
      category: 'Food',
      date: '2026-11-01',
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(many))
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(screen.getAllByRole('button', { name: /Delete.*Food/ })[0])

    // The failure is surfaced and the list is unchanged (the delete did not persist).
    expect(screen.getByRole('alert')).toHaveTextContent(/almost full/i)
    expect(screen.getAllByRole('listitem')).toHaveLength(200)
  })

  it('TST-006 ignores a delete when the row has no id (RVW-045)', () => {
    saveExpenses([{ amount: 1, category: 'Food', date: '2026-11-01' }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderDashboard()

    fireEvent.click(screen.getAllByRole('button', { name: /Delete/ })[0])

    // No id → nothing safe to delete; the list is unchanged and confirm is never consulted.
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(window.confirm).not.toHaveBeenCalled()
  })

  it('TST-006 gives each delete button a distinguishing accessible name (RVW-039)', () => {
    const stored: StoredExpense[] = [
      { id: 'a', amount: 42.5, category: 'Food', date: '2026-11-10' },
      { id: 'b', amount: 7.5, category: 'Transport', date: '2026-11-05' },
    ]
    saveExpenses(stored)

    renderDashboard()

    // Each button's accessible name includes its row, so they are distinguishable.
    expect(screen.getByRole('button', { name: /Delete.*42\.50 €.*Food/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Delete.*7\.50 €.*Transport/ })).toBeInTheDocument()
  })

  it('TST-004c caps the rendered list and notes the remainder (RVW-038)', () => {
    const many = Array.from({ length: 250 }, (_, i) => ({
      id: `id-${i}`,
      amount: 1,
      category: 'Food',
      date: '2026-11-01',
    }))
    // Via the migration path (a 250-row cookie write is refused).
    localStorage.setItem(STORAGE_KEY, JSON.stringify(many))

    renderDashboard()

    expect(screen.getAllByRole('listitem')).toHaveLength(200)
    expect(screen.getByText(/Showing the newest 200 of 250 expenses/)).toBeInTheDocument()
  })
})
