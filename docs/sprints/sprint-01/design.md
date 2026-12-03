---
gse:
  type: design
  sprint: 1
  branch: gse/sprint-01/integration
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-005, PLN-001]
    implements: [REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007]
    tested_by: [REQ-101]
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
      └─────┬─────┘  └────┬─────┘  └────┬──────┘ └──────┬──────┘
            │(type)       │             │               │
            └─────────────┴─────────────┴───────────────┘
                          domain modules import NO React
```

## Components

| Component | File | Responsibility | Depends on | REQs |
|---|---|---|---|---|
| `expense` | `src/expense.ts` | `CATEGORIES`, `Expense` types, `validateExpense`, `isCategory` | — | REQ-003 |
| `money` | `src/money.ts` | `formatAmount`, `monthTotal` | `expense` (type-only) | REQ-004 |
| `storage` | `src/storage.ts` | `saveExpenses`, `loadExpenses`, `STORAGE_KEY` (**cookie**, per DEC-005) | `expense` | REQ-007 |
| `ExpenseForm` | `src/ExpenseForm.tsx` | labelled fields, validation feedback, `onAdd` | `expense` | REQ-002, REQ-003 |
| `AddExpensePage` | `src/pages/AddExpense.tsx` | id generation, save, navigate home | `ExpenseForm`, `storage` | REQ-002 |
| `HomePage` | `src/pages/Home.tsx` | newest-first list, month total, delete | `money`, `storage` | REQ-004, REQ-005, REQ-006 |
| `App` | `src/App.tsx` | routes (`/`, `/add`) + layout/nav | pages | REQ-001 |

**Decomposition rules honoured:** single responsibility per module · dependencies flow volatile
(pages) → stable (domain) · no cycles.

**Framework-free boundary (DEC-007) — enforced by allow-list.** The domain modules live flat
under `src/` (there is no `src/domain/`), so the policy test asserts an explicit allow-list:
`src/expense.ts`, `src/money.ts`, `src/storage.ts` must **not** import `react`/`react-dom`, nor
any `src/pages/*` or `src/ExpenseForm.tsx` module.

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

  isCategory(value: unknown) -> value is Category

money.ts
  formatAmount(n: number) -> string                      e.g. 42.5 -> "42.50 €"  (toFixed, no Intl)
  monthTotal(list: Expense[], month: 'YYYY-MM') -> number

storage.ts   (cookie-backed — DEC-005; hardened per SEC-001 / SEC-003 / RVW-001 / RVW-004)
  STORAGE_KEY                                            cookie name

  saveExpenses(list: readonly ExpenseDraft[]) -> SaveResult
    SaveResult = { ok: true } | { ok: false; reason: 'capacity'; message: string }
    - Serialises, then encodeURIComponent-wraps the value.
    - Writes: `${STORAGE_KEY}=${encoded}; Path=/; SameSite=Strict; Max-Age=<n>` (+ `Secure`
      when the page is served over HTTPS).
    - PRE-CHECKS the encoded length: if it would approach the ≈4 KB per-cookie cap, returns
      { ok: false, reason: 'capacity' } and does NOT write — no silent truncation.
    - Never throws.

  loadExpenses() -> Expense[]
    - reads the cookie → decodeURIComponent → JSON.parse (guarded by try/catch)
    - missing or corrupt value → []
    - rows are routed through validateExpense (+ the id rule), invalid rows dropped
    - ONE-SHOT MIGRATION (RVW-002): if the cookie is absent but the legacy
      localStorage key `calcapp.expenses` exists, import its rows, write the cookie,
      then remove the legacy key.

ExpenseForm.tsx
  <ExpenseForm onAdd={(draft: ExpenseDraft) => void} />
    Side effects: calls onAdd exactly once per valid submit

App.tsx
  routes: RouteObject[]                                  exported for createMemoryRouter in tests
```

## Architecture Decisions

| DEC | Decision | Status |
|-----|----------|--------|
| **DEC-005** | Persistence = **browser cookie** (supersedes v0.1 localStorage); ≈4 KB cap, client-readable, transmitted on every request. Mitigations per SEC-001/002: `Path=/; SameSite=Strict; Secure` (HTTPS), short `Max-Age`, capacity guard. | accepted (learner, informed) |
| **DEC-006** | **One shared validation module** (`expense.ts`) reused by the form *and* load-time — load rows route through `validateExpense` (+ id rule) rather than re-deriving rules (amended per RVW-003). | accepted |
| **DEC-007** | **Framework-free domain modules** (`expense`/`money`/`storage` import no React); allow-list policy test enforces the boundary. | accepted |

## Security Notes

_(Step 5.5 security-auditor pass — no HIGH findings. Threat model: client-only SPA, no server, no auth, no network calls; asset = personal financial data.)_

- **SEC-001 — cookie attributes & encoding (MED):** addressed in the `storage.ts` contract above (`encodeURIComponent`; `Path=/; SameSite=Strict; Secure` on HTTPS; `Max-Age`).
- **SEC-002 — every-request transmission (MED):** cookies are attached to **every same-origin request**, so once deployed (Dockerfile + `/gse:deploy`) the payload can appear in server/CDN/access logs — a regression vs localStorage. **Accepted by the learner**; mitigations: tight scope, `SameSite=Strict`, short `Max-Age`, and the deployment must not log `Cookie` headers. Recorded in DEC-005.
- **SEC-003 — silent over-cap loss (MED):** addressed by the `SaveResult` return type + write-time length pre-check (no silent truncation).
- **SEC-004 — no CSP (LOW):** add `Content-Security-Policy: script-src 'self'`; invariant: *no raw-HTML sinks, no unreviewed third-party scripts*.
- **SEC-005 — `crypto.randomUUID()` needs a secure context (LOW):** HTTPS is a deployment requirement (Coolify terminates TLS); add a UUID fallback for non-secure contexts if needed.
- **SEC-006 — data classification (LOW):** the stored data is *personal financial data*; confidentiality **low**, at-rest protection **none** — accepted for a single-user local app.
- **No secrets:** the app holds no credentials or tokens.

## Dependency Graph

```
App ─▶ pages ─▶ { ExpenseForm, money, storage }
ExpenseForm ─▶ expense
storage ─▶ expense
money ─▶ expense (type-only)
expense ─▶ (nothing)
```
No circular dependencies.

## Open Items

- **TASK-008** must implement the migration (RVW-002), the `SaveResult` contract (RVW-001/SEC-003), cookie attributes/encoding (SEC-001), and route load-time validation through `validateExpense` (RVW-003).
- **REQ-007 AC4** (capacity warning) is now satisfiable via `SaveResult.reason === 'capacity'` surfaced in the Add/Home UI.

## Inform-tier Decisions

_Autonomous, low-risk choices made during DESIGN (P7). Accepted as-is at closure (spec P16 — Inform-Tier Summary)._

- Domain interfaces return a **Result object** (`{ ok } | { ok: false; reason }`) rather than throwing.
- Migration from localStorage → cookie is a **one-shot inside `loadExpenses`** (no separate migration module/task).
- Component diagram rendered as **ASCII** (not Mermaid).
- Framework-free policy test expressed as an **allow-list** of the three domain files (domain modules stay flat under `src/`).
- Load-time validation **reuses `validateExpense`** rather than introducing a schema library.
- Design captured in a **single `design.md`** (no separate `interfaces.md`).
