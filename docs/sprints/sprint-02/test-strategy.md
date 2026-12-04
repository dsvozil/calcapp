---
gse:
  type: test
  sprint: 2
  branch: gse/sprint-02/integration
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [TASK-011, PLN-002]
    implements: [REQ-101, REQ-102]
    decided_by: [DEC-009, DEC-004, DEC-007]
---

# Test Strategy — Sprint 2

> **Successor note.** Sprint 1's `test-strategy.md` was a *retrofit* mapping left in
> `status: draft`; it is frozen with the sprint. This document is the project's test
> strategy going forward. It starts from the sprint-1 mapping, states what changes, and
> spells out — per test — its **level** and its **edge cases**.

## Why this strategy

The app has one clean seam, and the whole strategy hangs off it:

```
pure logic  (no DOM)                    React UI  (needs a DOM)
  src/expense.ts   validateExpense        src/ExpenseForm.tsx
  src/money.ts     formatAmount/monthTotal src/pages/Home.tsx, AddExpense.tsx
  src/storage.ts   saveExpenses/loadExpenses   src/App.tsx (routes)
```

**Three reasons, drawn from this project:**

1. **Shape → most tests are unit.** Validation, money and storage are plain functions with no DOM dependency (enforced by DEC-007). Testing them directly is fast, deterministic and pins the exact rules — so **unit is the largest level**.
2. **Risk → `storage.ts` gets the densest edge cases.** Cookie persistence (DEC-005) carries an accepted data-loss risk (UXH-001 / DEC-008) and produced the two execution-confirmed bugs (RVW-001/002). It is tested as an **integration** test because it combines storage + validation + the browser cookie API — corruption, malformed encoding, capacity and migration all matter.
3. **Must-REQs → every REQ has at least one test; the primary flows have an acceptance test.** All eight carried-forward REQs are `must`. REQ-001 and REQ-002 are covered at **acceptance** level (driven through the rendered app); the remaining REQs are covered at unit/integration level where that is the honest level for the behaviour (rules in isolation, parts together). "Done" is anchored to the user-visible outcome wherever the REQ describes one.

**Alternative considered:** a full browser E2E layer (Playwright) with visual regression.
*Now* — adds a browser dependency, CI minutes and flake surface disproportionate to a two-screen app.
*3 months* — would catch real rendering/accessibility regressions jsdom cannot see.
*1 year* — valuable once the UI grows. Excluded this sprint; revisit when a real UI feature is scheduled.

## Test levels — what each means *here*

| Level | Definition | Where it lives | What it proves |
|---|---|---|---|
| **Unit** | **One function / one module**, called directly, no React. | `expense.test.ts`, `money.test.ts` | the rule is correct in isolation |
| **Integration** | **Parts together** — a component + validation, a page + storage + router, storage + validation + the cookie API. | `ExpenseForm.test.tsx`, `Home.test.tsx`, `capacity.test.tsx`, `storage.test.ts` | the parts agree on their contract |
| **Acceptance** | **What the user checks** — driven through the rendered app at a route, asserting a user-visible outcome. | `App.test.tsx`, `AddExpense.test.tsx` | the app does what the user asked |
| **Policy** | Static scan of the codebase's shape (no runtime). | `policy/*.test.ts` | the architecture rule holds |

## Test Strategy

- **Domain:** web (React 19 SPA, Vitest + Testing Library + jsdom)
- **Pyramid target:** Unit 60% / Integration 25% / Acceptance 10% / Policy 5%
- **Coverage target:** statements for `src/` ≥ 90% (REQ-101) — **enforced in CI** (Change #2)
- **Framework:** Vitest 4 (+ `@vitest/coverage-v8`)
- **Revisit when:** a new screen/UI feature is added; stored expenses approach the ≈4 KB cookie cap (which holds ≈20–27 rows with real `crypto.randomUUID` ids); a security-sensitive module appears; the project mode changes.
- **CI:** `.github/workflows/ci.yml` runs `npm run lint`, `npm run test:coverage`, `npm run build` on push/PR; the ≥90% target is now gated by `test.coverage.thresholds` in `vite.config.ts`.

## What changes vs sprint 1

| # | Change | Closes |
|---|---|---|
| 1 | `status: draft` → **`approved`** once the learner confirms | unapproved status |
| 2 | **Enforce** the 90% target in `vite.config.ts` instead of reporting only | RQ-001 / DEC-004 |
| 3 | **Wire the TST IDs** into the test files so the deterministic check passes | "11 declared / 0 referenced" |
| 4 | State the **TDD/ATDD policy** explicitly | completeness |
| 5 | Record the **visual-testing decision** as a decision | Gap 6 |
| 6 | Add per-test **level + edge cases** (this document) | altitude gap |

**Unchanged:** pyramid distribution, the TST set, the coverage target value, the test-data approach.

---

## Unit tests — one function in isolation

### TST-003 — `validateExpense` (validates REQ-003)

- **Component:** `src/expense.ts` — `validateExpense(draft)` and the `CATEGORIES` list
- **Contract:** returns `{ ok: true, value }` or `{ ok: false, message }` (total function, never throws)
- **Edge cases:**
  - `CATEGORIES` equals the fixed list `['Food','Transport','Housing','Leisure','Other']`
  - valid draft `{42.5,'Food','2026-11-10'}` → `ok` with the same value
  - amount given as a **string** `'42.5'` → normalised to the number `42.5`
  - amount `0` → rejected, message matches `/amount/i`
  - amount `-1` → rejected
  - amount `'abc'` (non-numeric) → rejected
  - **empty** category → rejected, message `/category/i`
  - category **outside the list** (`'Rent'`) → rejected
  - **empty** date → rejected, message `/date/i`
  - **first-offender order**: `{0,'',''}` → the *amount* message wins (amount before category)
  - **very small** amount `0.01` (and the string `'0.01'`) → accepted
  - **very large** amount `1_000_000_000` (1e9) and `Number.MAX_SAFE_INTEGER` → accepted (v0.1 sets no upper bound)
  - **non-finite** amount `Infinity`, `-Infinity`, `NaN` → rejected (guard is `Number.isFinite`), message `/amount/i`
- **Level:** unit

### TST-004a — `formatAmount` (validates REQ-004)

- **Component:** `src/money.ts` — `formatAmount(n)`
- **Edge cases:**
  - `42.5` → `'42.50 €'` (two decimals + euro sign)
  - `7` → `'7.00 €'` (whole number padded)
  - `0` → `'0.00 €'` (no minus sign, no extra decimals)
  - uses a **plain space** — must not contain a non-breaking space `\u00a0` or narrow nbsp `\u202f`
  - **very small** `0.01` → `'0.01 €'`
  - **rounding** `0.005` → `'0.01 €'` and `0.004` → `'0.00 €'` (documented `toFixed(2)` behaviour)
  - **very large** `999999999.99` → `'999999999.99 €'`; `1e20` → `'100000000000000000000.00 €'`
  - **beyond `toFixed` range** `1e21` → plain decimal `'1000000000000000000000.00 €'`, never the exponential `'1e+21 €'`
  - **negative large** `-1e21` → `'-1000000000000000000000.00 €'`; `-5` → `'-5.00 €'`; `-0` → `'0.00 €'`
  - **non-finite** `Infinity` / `NaN` → the neutral placeholder `'—'` (never `'Infinity €'` / `'NaN €'`) — the domain layer does not throw
- **Level:** unit

### TST-004b — `monthTotal` (validates REQ-004)

- **Component:** `src/money.ts` — `monthTotal(expenses, 'YYYY-MM')`
- **Edge cases:**
  - mixed months → sums **only** the given month (42.5 + 12 = 54.5)
  - month with **no** matching expense → `0`
  - **empty** list → `0`
  - **floating-point accumulation**: `0.1 + 0.2` → `0.3` (rounded to cents)
  - **large sum** → cent-rounding is exact only while `|total| ≤ ~9e13`; beyond that (and on overflow to `Infinity`) the raw finite sum is returned, never a rounded-wrong or a manufactured non-finite value (RVW-005)
- **Level:** unit

### TST-011 — domain contracts (verifies DESIGN)

- **Component:** `validateExpense` total-function contract; `SaveResult` union
- **Edge cases:** the union is discriminated (`ok`/`reason`) and every branch is reachable; no input path throws
- **Level:** unit

---

## Integration tests — parts together

### TST-007 — cookie persistence + load-time validation (`storage.ts` + `expense.ts` + cookie API) (validates REQ-007)

- **Parts:** `storage.ts` × `expense.ts` (load routes through `validateExpense`) × `document.cookie`
- **Edge cases:**
  - **round-trip** — `loadExpenses()` returns exactly what `saveExpenses()` wrote
  - save an **empty** list → load `[]`
  - **missing** cookie → `[]`
  - **corrupt** JSON (`'{"amount": 42.5, "category":'`) → `[]`
  - stored JSON that is **not a list** (`'{}'`, `'"hello"'`, `'null'`, `'42'`, `'{"expenses": []}'`) → `[]`
  - **invalid rows dropped** on load: missing amount, string amount, zero amount, unknown category, blank date, and a `null` row — all dropped, the valid row kept
  - a valid draft that carries **no id** is kept
  - **non-string date** (numeric / missing / `null`) → dropped **without throwing** (RVW-001 regression)
  - **malformed percent-encoded** cookie (`%E0%A4%A`) → `[]`, no throw (RVW-002 regression)
  - values with cookie-unsafe characters (spaces, commas, quotes) survive the encode/decode round-trip
  - **capacity guard** — a payload >≈4 KB is refused (`reason: 'capacity'`) and the previous value is **not overwritten** (no silent truncation)
  - **migration** — legacy `localStorage` data is migrated into the cookie **once** and the legacy key is cleared
  - **large amounts** inflate the payload: a few 1e9-scale amounts still fit, but the capacity guard is **byte-driven, not row-driven** (one huge value can trip it)
  - **byte-exact boundary** → a payload at the ≈4 KB cap is accepted; one byte over is refused (`reason: 'capacity'`) and the previous value is left intact
- **Level:** integration

### TST-002 — `ExpenseForm` (component + validation) (validates REQ-002)

- **Parts:** `ExpenseForm.tsx` × `expense.ts` validation
- **Edge cases:**
  - exposes **labelled** Amount / Category / Date fields
  - valid submit → `onAdd` called **once** with exactly the entered values
  - **empty** submit → `onAdd` not called; alert `'Amount must be a positive number'`; Amount `aria-invalid="true"`, Date **not** marked
  - **partial** submit (amount only) → alert `'Date is required'`, Date marked; fixing the date clears the alert and submits once
- **Level:** integration

### TST-004c / TST-005 — dashboard list, total and empty state (`Home` + router + storage + money) (validates REQ-004, REQ-005)

- **Parts:** `Home.tsx` × router × `storage.ts` × `money.ts`
- **Edge cases:**
  - lists every expense **newest-first**; each row shows amount / category / date
  - total counts **only the current month** (clock frozen with `vi.setSystemTime`)
  - **no expenses** → `'No expenses yet'` + `'Total: 0.00 €'`
  - **~1000 items** → **reachable through the UI via the legacy-migration path**: `loadExpenses` returns the migrated list even when the cookie write is refused, so `Home` renders all 1000 rows (DEC-008 risk area); the cookie caps *fresh* storage at ≈20–27 rows
- **Level:** integration

### TST-006 — delete with confirmation (`Home` + `window.confirm` + storage) (validates REQ-006)

- **Edge cases:**
  - `confirm → true` → removes **only** that expense from the list, the total and storage
  - `confirm → false` → list, total and storage are **unchanged**
- **Level:** integration

### TST-007b — capacity warning UI (`capacity.test.tsx`) (validates REQ-007 AC4)

- **Parts:** router × `storage.ts` (byte accounting) × banner UI
- **Edge cases:**
  - **near capacity** (≈3800 B) → advisory banner (`role="status"`, /running out of space/) on `/add`
  - near capacity → banner on the **dashboard** too
  - **small** payload → no banner
  - save that **would exceed** capacity → stays on `/add` and shows an alert (`role="alert"`, /almost full/) — the failure is surfaced, not swallowed
- **Level:** integration

---

## Acceptance tests — what the user checks

### TST-001 — navigation (validates REQ-001)

- **Checks:** home shows the `CalcApp` heading; `/add` shows `Add Expense`; both routes offer `Dashboard` (`/`) and `Add Expense` (`/add`) links
- **Edge cases:** each route reached via `createMemoryRouter`; link `href`s are exact
- **Level:** acceptance

### TST-002b — add flow end-to-end (validates REQ-002)

- **Checks:** submitting the form at `/add` stores **exactly one** expense and returns to the dashboard
- **Edge cases:** rendered inside **StrictMode** — the development double-render must **not** save the expense twice (id generated in the submit handler)
- **Level:** acceptance

---

## Policy tests — the codebase's shape (static, no runtime)

### TST-009 — framework-free domain boundary (enforces DEC-007)

- **Edge cases:** each of `src/expense.ts`, `src/money.ts`, `src/storage.ts` must match **none** of the forbidden import patterns (React, react-dom, `ExpenseForm`, `pages/*`, `App`)
- **Level:** policy

### TST-010 — no circular imports (enforces design § Dependency Graph)

- **Edge cases:** the whole `src/` import graph is **acyclic** (DFS); the failure names the cycle
- **Level:** policy

---

## TDD / ATDD policy

`testing.strategy: auto` (`.gse/config.yaml`): every **code** task that traces a REQ with
acceptance criteria starts with its acceptance test — written, run, and seen **failing** —
before the implementation; artefact-only work and tasks without acceptance criteria use
test-after. The failing test is shown before the code is written.

## Test Data Management

- Domain objects built **inline per test** (no shared fixtures that could mask drift).
- `tests/setup.ts` clears `localStorage`/cookies and restores mocks in `afterEach`.
- Clock frozen with `vi.setSystemTime` for month-total tests (no date flakiness).

## CI Integration

`.github/workflows/ci.yml` runs `npm run lint`, `npm run test:coverage`, `npm run build`
on push/PR. **Change:** `vite.config.ts` gains `test.coverage.thresholds` (statements 90),
so a drop below the REQ-101 target **fails CI** instead of merely reporting.

## Review Passes

- **Strategy review (`[STRATEGY]`):** not triggered (budget 3 < 15; non-security domain).
- **TST-spec review (`[TST-SPEC]`):** not triggered (11 TSTs < 20; no `quality_gap`).
- **TST implementation check (deterministic):** after this task every declared TST resolves to a test in `tests/` — TST-007b in `capacity.test.tsx`, TST-008 in `meta.test.ts`, TST-011 in `contracts.test.ts`.

## Requirements Coverage Matrix

| REQ | Priority | TST(s) | Level(s) |
|-----|----------|--------|----------|
| REQ-001 | must | TST-001 | acceptance |
| REQ-002 | must | TST-002, TST-002b | integration + acceptance |
| REQ-003 | must | TST-003 | unit |
| REQ-004 | must | TST-004a/b/c | unit + integration |
| REQ-005 | must | TST-005 | integration |
| REQ-006 | must | TST-006 | integration |
| REQ-007 | must | TST-007, TST-007b, TST-011 | integration + unit |
| REQ-101 | must | TST-008 | meta (CI) |
| REQ-102 | must | TST-008 (+ deterministic TST-implementation check) | meta |

## Open items for PRODUCE (TASK-011)

1. Add `test.coverage.thresholds` to `vite.config.ts` (Change #2).
2. Add a `TST-NNN` reference to each test file above (Change #3).
3. Add the **boundary-amount** assertions (small `0.01`, large `1e9` / `MAX_SAFE_INTEGER`, non-finite `Infinity`/`NaN`, `toFixed` overflow at `1e21`, float accumulation). If any fails it is a **real defect**: fix it inside TASK-011 if small, otherwise record a follow-up TASK.
4. Re-run `npm run test:run` + `npm run lint` and confirm green.
