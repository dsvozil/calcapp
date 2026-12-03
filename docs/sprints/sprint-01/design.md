---
gse:
  type: design
  sprint: 1
  branch: gse/sprint-01/integration
  status: draft
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-005, PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-101]
    tested_by: []
    decided_by: [DEC-005, DEC-006, DEC-007]
---

# Design — Sprint 1

> **Retrofit note.** Sprint 1 documents the architecture that v0.1 already implements, **except**
> `storage` — DEC-005 changes persistence from `localStorage` to a browser cookie (TASK-008),
> a behavioural change carried by this sprint.

## Component Diagram

```
                    ┌─────────────────────────┐
                    │         App.tsx          │   routes + layout/nav
                    │  (createBrowserRouter)   │
                    └───────────┬─────────────┘
                    ┌───────────┴─────────────┐
          ┌─────────▼─────────┐     ┌─────────▼─────────┐
          │  pages/Home.tsx    │     │ pages/AddExpense   │
          │ list · total · del │     │ id · save · nav    │
          └───┬───────────┬───┘     └───┬───────────┬───┘
              │           │             │           │
      ┌───────▼───┐  ┌────▼─────┐  ┌────▼──────┐ ┌──▼──────────┐
      │ money.ts  │  │storage.ts│  │ExpenseForm│ │ expense.ts  │
      │ format·   │  │ save·    │  │ fields·   │ │ CATEGORIES· │
      │ monthTotal│  │ load     │  │ onAdd     │ │ validate    │
      └───────────┘  └────┬─────┘  └────┬──────┘ └──────┬──────┘
                          │             │               │
                          └─────────────┴───────────────┘
                          domain modules import NO React
```

## Components

| Component | File | Responsibility | Depends on | REQs |
|---|---|---|---|---|
| `expense` | `src/expense.ts` | `CATEGORIES`, `Expense` types, `validateExpense`, `isCategory` | — | REQ-003 |
| `money` | `src/money.ts` | `formatAmount`, `monthTotal` | — | REQ-004 |
| `storage` | `src/storage.ts` | `saveExpenses`, `loadExpenses`, `STORAGE_KEY` (**cookie**, per DEC-005) | `expense` | REQ-007 |
| `ExpenseForm` | `src/ExpenseForm.tsx` | labelled fields, validation feedback, `onAdd` | `expense` | REQ-002, REQ-003 |
| `AddExpensePage` | `src/pages/AddExpense.tsx` | id generation, save, navigate home | `ExpenseForm`, `storage` | REQ-002 |
| `HomePage` | `src/pages/Home.tsx` | newest-first list, month total, delete | `money`, `storage` | REQ-004, REQ-005, REQ-006 |
| `App` | `src/App.tsx` | routes (`/`, `/add`) + layout/nav | pages | REQ-001 |

**Decomposition rules honoured:** single responsibility per module · dependencies flow volatile
(pages) → stable (domain) · `expense`/`money`/`storage` are framework-free (DEC-007) · no cycles.

## Shared State

| Name | Scope (components) | Mechanism | Rationale | Traces |
|------|-------------------|-----------|-----------|--------|
| `expenses` | `HomePage`, `AddExpensePage`, `storage` | **browser cookie** (single source of truth); re-read via `loadExpenses()` on mount — no in-memory global store | The list must be consistent between the page that writes it (Add) and the page that renders it (Home) | REQ-004, REQ-007 |

> No other shared state identified — the app has no session, filter or auth state.

## Interface Contracts

```
expense.ts
  validateExpense(input: { amount: number|string; category: string; date: string })
    -> { ok: true;  value: ExpenseDraft }
     | { ok: false; field: 'amount'|'category'|'date'; message: string }
    Errors: none thrown (total function)
    Invariants: amount is finite and > 0; category ∈ CATEGORIES; date non-empty

  isCategory(value: unknown) -> value is Category        (shared with storage)

money.ts
  formatAmount(n: number) -> string                      e.g. 42.5 -> "42.50 €"  (toFixed, no Intl)
  monthTotal(list: Expense[], month: 'YYYY-MM') -> number

storage.ts   (cookie-backed — DEC-005)
  STORAGE_KEY                                            cookie name
  saveExpenses(list: Expense[]) -> void                  serialises to the cookie
  loadExpenses() -> Expense[]                            [] on missing/corrupt; drops invalid rows
  Errors: never throws; capacity guard warns near 4 KB

ExpenseForm.tsx
  <ExpenseForm onAdd={(draft: ExpenseDraft) => void} />
    Side effects: calls onAdd exactly once per valid submit

App.tsx
  routes: RouteObject[]                                  exported for createMemoryRouter in tests
```

## Architecture Decisions

| DEC | Decision | Status |
|-----|----------|--------|
| **DEC-005** | Persistence = **browser cookie** (supersedes v0.1 localStorage); ≈4 KB cap, XSS-readable, no server | accepted (learner) |
| **DEC-006** | **One shared validation module** (`expense.ts`), reused by the form *and* load-time | accepted |
| **DEC-007** | **Framework-free domain modules** (`expense`/`money`/`storage` import no React); policy test enforces the boundary | accepted |

## Security Notes

- **DEC-005 introduces a client-readable cookie.** Any script on the page (XSS) can read it; `HttpOnly` is impossible for a client-only store. Mitigation for this sprint: the app renders no untrusted HTML (React escapes by default). *(Turned into a design-time security finding at Step 5.5.)*
- **Capacity:** the 4 KB cookie ceiling is a data-integrity risk (silent loss). REQ-007 AC4 requires a capacity warning.
- **No secrets:** the app holds no credentials or tokens.

## Dependency Graph

```
App ─▶ pages ─▶ { ExpenseForm, money, storage }
ExpenseForm ─▶ expense
storage ─▶ expense
money, expense ─▶ (nothing)
```
No circular dependencies.
