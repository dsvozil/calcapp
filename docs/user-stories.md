# CalcApp v0.1 — user stories

In this course a **user story** is the sentence of a functional requirement:
*As a [actor], I want [a function], so that [a reason]*, with testable acceptance
criteria. For v0.1 the stories were first proposed by the planning agent, split into
atomic development tasks (`docs/plan.md`, T1–T8), and later formalised as numbered
requirements (`docs/sprints/sprint-01/reqs.md`, REQ-001…REQ-007).

- **Actor:** the app user — a person on a budget.
- **Scope of v0.1:** a personal budget tracker: add an expense (amount, category, date),
  list expenses with a monthly total, two pages with navigation, data in `localStorage`,
  and delete an expense.
- **Fixed decisions:** categories are a fixed list (Food, Transport, Housing, Leisure,
  Other); no description field; delete asks for confirmation (`window.confirm`);
  "this month" is the current calendar month; the list shows all expenses newest-first;
  no styling this version.

---

## US-1 · Two pages with navigation

> As an app user, I want to navigate between a Dashboard (`/`) and an Add Expense page
> (`/add`), so that viewing is separated from data entry.

**Acceptance criteria**

1. Given the routes mounted in a `createMemoryRouter`, when I request `/add`, then the
   heading "Add Expense" is shown.
2. Given any page, then it offers links "Dashboard" (`/`) and "Add Expense" (`/add`).

*Source:* plan T4 (`feat/routing`) · REQ-001

---

## US-2 · Add an expense

> As an app user, I want to record an expense through a labelled form (amount, category,
> date), so that I can log my spending.

**Acceptance criteria**

1. Given the form is rendered, then amount, category and date are exposed as labelled
   fields.
2. Given fields `42.5` / `Food` / `2026-11-10`, when I submit, then `onAdd` is called once
   with exactly those values.
3. Given a successful submit from `/add`, then the app is at `/` and exactly one matching
   expense is stored (id generated in the submit handler so StrictMode's double render
   does not duplicate it).

*Source:* plan T5, T6 (`feat/expense-form`, `feat/add-expense-flow`) · REQ-002

---

## US-3 · Expense validation

> As an app user, I want invalid input rejected with a clear first-offender message, so
> that corrupt or meaningless data does not enter the store.

**Acceptance criteria**

1. Given `{42.5, 'Food', '2026-11-10'}`, then `validateExpense` accepts it.
2. Given amount `0`, `-1` or `'abc'`, an empty category, or an empty date, then
   `validateExpense` rejects it and returns a message for the first offending field.
3. Given a rejected field, then the form marks it `aria-invalid` and shows the message.

*Source:* plan T1 (`feat/expense-model`) · REQ-003

---

## US-4 · Dashboard list and month total

> As an app user, I want to see all expenses newest-first with the total for the current
> calendar month, so that I know what I spent.

**Acceptance criteria**

1. Given `42.50 Food` dated this month and `7.50 Transport` dated last month, then the
   list shows both newest-first and the total is `42.50 €`.
2. Given `formatAmount(42.5)`, then the result is `'42.50 €'` (plain `toFixed`, no
   locale/narrow no-break spaces).
3. Given `monthTotal(expenses, '2026-11')`, then only that month's expenses are summed.
4. Given a stored expense, then its row renders as `<amount> — <category> — <date>`
   (e.g. `42.50 € — Food — 2026-11-10`).

*Source:* plan T2, T7 (`feat/money-helpers`, `feat/dashboard`) · REQ-004

---

## US-5 · Empty state

> As an app user, I want a clear message when there is nothing to show, so that the first
> screen is not blank or ambiguous.

**Acceptance criteria**

1. Given no stored expenses, then the dashboard reads "No expenses yet" and the total is
   `0.00 €`.

*Source:* plan T7 (`feat/dashboard`) · REQ-005

---

## US-6 · Delete an expense with confirmation

> As an app user, I want to remove a single expense after confirming, so that I can
> correct data-entry mistakes without clearing everything.

**Acceptance criteria**

1. Given `window.confirm` stubbed to `true`, when I delete an expense, then only that
   expense is removed from the list and from storage, and the total updates.
2. Given `window.confirm` stubbed to `false`, then the list, total and storage are
   unchanged.

*Source:* plan T8 (`feat/delete-expense`) · REQ-006

---

## US-7 · Persistence and load-time validation

> As an app user, I want my expenses to persist across reloads, with corrupted data
> handled safely, so that I have durability offline without a server.

**Acceptance criteria**

1. Given `saveExpenses()` writes a list, then `loadExpenses()` returns exactly that list.
2. Given a missing key or corrupt JSON under `calcapp.expenses`, then `loadExpenses()`
   returns `[]`.
3. Given stored rows that fail validation, then the invalid rows are dropped on load
   rather than breaking the page.

*Source:* plan T3 (`feat/expense-storage`) · REQ-007

---

## Non-functional

### US-NFR-1 · Test coverage (maintainability)

> As the team maintaining CalcApp, I want statement coverage of `src/` to stay at or above
> 90%, so that the retrofit does not silently lose coverage.

**Acceptance criteria**

1. Given `npm run test:coverage`, then statements for `src/` are ≥ 90%.
2. Given the coverage report, then no `src/` file is absent from the table.

*Source:* REQ-101 · measured with Vitest v8 provider

---

## Traceability — plan tasks → user stories → requirements

| Plan task (day 2) | User story | Requirement |
|---|---|---|
| T1 — Expense model and validation | US-3 | REQ-003 |
| T2 — Money helpers | US-4 | REQ-004 |
| T3 — Save and load expenses (localStorage) | US-7 | REQ-007 |
| T4 — Two pages and navigation | US-1 | REQ-001 |
| T5 — ExpenseForm component | US-2 | REQ-002 |
| T6 — Add flow: form → storage → home | US-2 | REQ-002 |
| T7 — Dashboard list and total | US-4, US-5 | REQ-004, REQ-005 |
| T8 — Delete an expense with confirmation | US-6 | REQ-006 |
| — (new NFR) | US-NFR-1 | REQ-101 |

Two plan tasks (T5, T6) both serve the same story (US-2); one plan task (T7) serves two
stories (US-4 and US-5). This is normal: a *task* is one unit of work, a *story* is one
unit of user value. Focus on tasks; judge on stories.
