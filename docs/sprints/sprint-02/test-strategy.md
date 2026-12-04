---
gse:
  type: test
  sprint: 2
  branch: gse/sprint-02/integration
  status: draft
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [TASK-011, PLN-002]
    implements: [REQ-101, REQ-102]
    decided_by: [DEC-009, DEC-010, DEC-011, DEC-007]
---

# Test Strategy — Sprint 2 (revision 2)

> **Successor note.** Sprint 1's `test-strategy.md` was a *retrofit* mapping left in
> `status: draft`; it is frozen with the sprint. This document is the project's test
> strategy going forward.
>
> **Revision 2 (2026-12-04).** Produced by `/gse:tests --strategy` after the round-2 review.
> It corrects: the pyramid claim (target vs measured), the level taxonomy (adds **Meta**;
> lists `contracts.test.ts` under Unit), the missing `### TST-008` section, the false
> REQ-102→TST-008 trace (REQ-102 now has its own test, **TST-012**), the non-discriminating
> `monthTotal` bound case, the stale TST count, and the `decided_by` links. Re-approval
> required (`status: draft`).

## Why this strategy

The app has one clean seam, and the whole strategy hangs off it:

```
pure logic  (no DOM)                    React UI  (needs a DOM)
  src/expense.ts   validateExpense        src/ExpenseForm.tsx
  src/money.ts     formatAmount/monthTotal src/pages/Home.tsx, AddExpense.tsx
  src/storage.ts   saveExpenses/loadExpenses   src/App.tsx (routes)
```

**Three reasons, drawn from this project:**

1. **Shape → most tests are unit.** Validation, money and storage are plain functions with no DOM dependency (enforced by DEC-007). Testing them directly is fast, deterministic and pins the exact rules.
2. **Risk → `storage.ts` gets the densest edge cases.** Cookie persistence (DEC-005) carries an accepted data-loss risk (UXH-001 / DEC-008) and produced the two execution-confirmed bugs (RVW-001/002). It is tested as an **integration** test because it combines storage + validation + the browser cookie API — corruption, malformed encoding, capacity and migration all matter.
3. **Must-REQs → every REQ has at least one test; the primary flows have an acceptance test.** All eight carried-forward REQs are `must`. REQ-001 and REQ-002 are covered at **acceptance** level (driven through the rendered app); the remaining REQs are covered at unit/integration level where that is the honest level for the behaviour.

**Alternative considered:** a full browser E2E layer (Playwright) with visual regression.
*Now* — adds a browser dependency, CI minutes and flake surface disproportionate to a two-screen app.
*3 months* — would catch real rendering/accessibility regressions jsdom cannot see.
*1 year* — valuable once the UI grows. Excluded this sprint; revisit when a real UI feature is scheduled.

## Test levels — what each means *here*

| Level | Definition | Where it lives | What it proves |
|---|---|---|---|
| **Unit** | **One function / one module**, called directly, no React. | `expense.test.ts`, `money.test.ts`, `contracts.test.ts` | the rule is correct in isolation |
| **Integration** | **Parts together** — a component + validation, a page + storage + router, storage + validation + the cookie API. | `ExpenseForm.test.tsx`, `Home.test.tsx`, `capacity.test.tsx`, `storage.test.ts` | the parts agree on their contract |
| **Acceptance** | **What the user checks** — driven through the rendered app at a route, asserting a user-visible outcome. | `App.test.tsx`, `AddExpense.test.tsx` | the app does what the user asked |
| **Policy** | Static scan of the codebase's shape (no runtime). | `policy/*.test.ts` | the architecture rule holds |
| **Meta** | Asserts a *build/CI configuration* property that has no runtime path. | `meta.test.ts` | the coverage gate is wired |

> **Tie-break (RVW-050).** *Acceptance* is reserved for the **app-shell routing flows** — a page reached through the router and asserted as a user-visible outcome (`App.test.tsx`, `AddExpense.test.tsx`). A page-level test that mounts the routes but asserts a *page's* behaviour (list, total, capacity banner) is **Integration**: it proves the parts agree, not that the flow exists.

## Test Strategy

- **Domain:** web (React 19 SPA, Vitest + Testing Library + jsdom)
- **Pyramid target:** Unit 60% / Integration 25% / Acceptance 10% / Policy 5%
- **Pyramid measured (75 cases):** Unit 34 (45%) / Integration 30 (40%) / Acceptance 5 (7%) / Policy 4 (5%) / Meta 2 (3%). **Deviation accepted** — the skew is integration-heavy because the storage/capacity/dashboard behaviours are genuinely cross-module; it is recorded rather than asserted away.
- **Coverage target:** statements for `src/` ≥ 90% (REQ-101) — **enforced in CI**. Scope: `coverage.include` lists every `src/**/*.{ts,tsx}`, so the table has no gap (REQ-101 AC2); `main.tsx` is the Vite bootstrap and shows 0%.
- **Framework:** Vitest 4 (+ `@vitest/coverage-v8`)
- **Revisit when:** a new screen/UI feature is added; stored expenses approach the ≈4 KB cookie cap (which holds ≈20–27 rows with real `crypto.randomUUID` ids); a security-sensitive module appears; the project mode changes.
- **CI:** `.github/workflows/ci.yml` runs `npm run lint`, `npm run test:coverage`, `npm run build` on push/PR; the ≥90% target is gated by `test.coverage.thresholds` in `vite.config.ts`.

## What changes vs sprint 1

| # | Change | Closes |
|---|---|---|
| 1 | `status: draft` → **`approved`** once the learner confirms | unapproved status |
| 2 | **Enforce** the 90% target in `vite.config.ts` instead of reporting only | RQ-001 / DEC-011 |
| 3 | **Wire the TST IDs** into the test files so the deterministic check passes | "declared / 0 referenced" |
| 4 | State the **TDD/ATDD policy** explicitly | completeness |
| 5 | Record the **visual-testing decision** as a decision | Gap 6 |
| 6 | Add per-test **level + edge cases** (this document) | altitude gap |
| 7 | Add **TST-012** so REQ-102 is verified by a test, not a fiction | RVW-026 |

---

## Unit tests — one function in isolation

### TST-003 — `validateExpense` (validates REQ-003)

- **Component:** `src/expense.ts` — `validateExpense(draft)` and the `CATEGORIES` list
- **Contract:** returns `{ ok: true, value }` or `{ ok: false, field, message }` (total function, never throws)
- **Edge cases:**
  - `CATEGORIES` equals the fixed list `['Food','Transport','Housing','Leisure','Other']`
  - valid draft `{42.5,'Food','2026-11-10'}` → `ok` with the same value
  - amount given as a **string** `'42.5'` → normalised to the number `42.5`
  - amount `0` / `-1` / `'abc'` → rejected, message `/amount/i`
  - **empty** category and category **outside the list** (`'Rent'`) → rejected, message `/category/i`
  - **empty** date → rejected, message `/date/i`
  - **first-offender order**: `{0,'',''}` → the *amount* message wins
  - **very small** `0.01` (and `'0.01'`) → accepted; **very large** `1e9` / `MAX_SAFE_INTEGER` → accepted
  - **non-finite** `Infinity`, `-Infinity`, `NaN` → rejected (`Number.isFinite` guard)
- **Level:** unit

### TST-004a — `formatAmount` (validates REQ-004)

- **Component:** `src/money.ts` — `formatAmount(n)`
- **Edge cases:**
  - `42.5` → `'42.50 €'`; `7` → `'7.00 €'`; `0` → `'0.00 €'`; **plain space** (no `\u00a0`/`\u202f`)
  - **very small** `0.01` → `'0.01 €'`; **rounding** `0.005` → `'0.01 €'`, `0.004` → `'0.00 €'`
  - **very large** `999999999.99`, `1e20`, `1e21` → plain decimal, never exponential
  - **negative large** `-1e21`; `-5`; `-0` → `'0.00 €'`
  - **non-finite** `Infinity` / `NaN` → the placeholder `'—'` (never throws)
  - **known limit (accepted):** for `|n| ≥ 1e23` the BigInt branch prints the double's exact value (e.g. `1e23` → `'99999999999999991611392.00 €'`), not the decimal the user typed; recorded by an assertion (RVW-028).
- **Level:** unit

### TST-004b — `monthTotal` (validates REQ-004)

- **Component:** `src/money.ts` — `monthTotal(expenses, 'YYYY-MM')`
- **Edge cases:**
  - mixed months → sums **only** the given month; no match → `0`; **empty** list → `0`
  - **floating-point accumulation**: `0.1 + 0.2` → `0.3` (rounded to cents)
  - **bound**: cent-rounding is exact iff `|total| ≤ Number.MAX_SAFE_INTEGER / 100 ≈ 9.007e13`; beyond that the raw sum is returned. **The regression test must use a value where rounding changes the result** (e.g. `123456789012345.678`), not a value that sits exactly on the bound.
  - **overflow**: if the *inputs* overflow, the raw sum is `±Infinity` — the function's contract is "returns the raw sum, which may be non-finite"; the display layer degrades it to `'—'`.
- **Level:** unit

### TST-011 — domain contracts (verifies DESIGN)

- **Component:** `validateExpense` total-function contract; `SaveResult` union
- **Edge cases:** the union is discriminated (`ok`/`reason`) and every branch is reachable; no input path throws
- **Level:** unit

### TST-012 — strategy fidelity (validates REQ-102)

- **Component:** `docs/sprints/sprint-02/test-strategy.md` (parsed) × `tests/`
- **Edge cases:** the strategy is `status: approved`; every `### TST-NNN` it declares appears as a literal in `tests/`; the declared REQ→TST matrix has no `must` REQ without a test
- **Level:** meta
- **Note:** implemented in `tests/strategy.test.ts`; it automates the previously manual "deterministic TST-implementation check", closing the REQ-102 traceability fiction (RVW-026).

---

## Integration tests — parts together

### TST-007 — cookie persistence + load-time validation (`storage.ts` + `expense.ts` + cookie API) (validates REQ-007)

- **Parts:** `storage.ts` × `expense.ts` (load routes through `validateExpense`) × `document.cookie`
- **Edge cases:**
  - **round-trip**; save an **empty** list → `[]`; **missing** cookie → `[]`
  - **corrupt** JSON → `[]`; stored JSON that is **not a list** (`'{}'`, `'"hello"'`, `'null'`, `'42'`, `'{"expenses": []}'`) → `[]`
  - **invalid rows dropped** on load: missing / string / zero amount, unknown category, blank date, `null` row — valid row kept; a valid draft with **no id** is kept
  - **non-string date** → dropped without throwing; **malformed percent-encoded** cookie → `[]`, no throw
  - values with cookie-unsafe characters survive the round-trip — **declared; test pending** (current test only exercises structural JSON punctuation)
  - **capacity guard** — a payload over the cap is refused (`reason: 'capacity'`) and the previous value is **not overwritten**; **byte-exact boundary** (accept at cap, refuse one over)
  - **migration** — legacy `localStorage` data is migrated into the cookie once and the legacy key cleared
  - **large amounts** inflate the payload (byte-driven, not row-driven) — **declared; test pending**
  - **guard scope:** `encodedLength` measures the payload (`name=value`); the guard reserves 64 bytes of headroom for the `; Path; SameSite; Max-Age[; Secure]` suffix so the whole Set-Cookie stays under 4096 (RVW-025)
- **Level:** integration

### TST-002 — `ExpenseForm` (component + validation) (validates REQ-002)

- **Parts:** `ExpenseForm.tsx` × `expense.ts` validation
- **Edge cases:** labelled fields; valid submit → `onAdd` once with exact values; empty submit → alert `'Amount must be a positive number'` + `aria-invalid` on Amount only; partial submit → `'Date is required'`, cleared on fix and submitted once
- **Level:** integration

### TST-004c / TST-005 — dashboard list, total and empty state (`Home` + router + storage + money) (validates REQ-004, REQ-005)

- **Parts:** `Home.tsx` × router × `storage.ts` × `money.ts`
- **Edge cases:**
  - lists every expense **newest-first**; each row shows amount / category / date; total counts **only the current month**
  - **no expenses** → `'No expenses yet'` + `'Total: 0.00 €'`
  - **large list** → reachable via the legacy-migration path; `Home` renders the newest 200 rows and notes the remainder, so a huge migrated list cannot freeze the paint (RVW-023 / RVW-038)
  - **row/total consistency:** `monthTotal` sums the displayed (cent-rounded) row values, so the total equals the sum of the rows (RVW-029)
- **Level:** integration

### TST-006 — delete with confirmation (`Home` + `window.confirm` + storage) (validates REQ-006)

- **Edge cases:** `confirm → true` removes only that expense from list, total and storage; `confirm → false` changes nothing; **delete on an over-cap migrated list does not persist** (open item — `handleDelete` ignores the `SaveResult`).
- **Level:** integration

### TST-007b — capacity warning UI (`capacity.test.tsx`) (validates REQ-007 AC4)

- **Parts:** router × `storage.ts` (byte accounting) × banner UI
- **Edge cases:** near capacity (≈3800 B) → banner on `/add` and on the dashboard; small payload → no banner; a save that would exceed capacity stays on `/add` and shows an alert
- **Level:** integration

---

## Acceptance tests — what the user checks

### TST-001 — navigation (validates REQ-001)

- **Checks:** home shows `CalcApp`; `/add` shows `Add Expense`; both routes offer `Dashboard` (`/`) and `Add Expense` (`/add`) links with exact `href`s
- **Level:** acceptance

### TST-002b — add flow end-to-end (validates REQ-002)

- **Checks:** submitting at `/add` stores **exactly one** expense and returns to the dashboard
- **Edge cases:** rendered inside **StrictMode** — the dev double-render must not save twice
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

## Meta tests — build/CI wiring

### TST-008 — coverage gate is wired (validates REQ-101 AC3)

- **Checks:** `vite.config.ts` declares `coverage.thresholds.statements: 90`; `.github/workflows/ci.yml` runs `npm run test:coverage`
- **Edge cases:** the regex must anchor on the threshold block (not match `900`); paths resolved from the project root
- **Level:** meta

### TST-012 — strategy fidelity (validates REQ-102) — see Unit section

---

## TDD / ATDD policy

`testing.strategy: auto` (`.gse/config.yaml`): every **code** task that traces a REQ with
acceptance criteria starts with its acceptance test — written, run, and seen **failing** —
before the implementation; artefact-only work and tasks without acceptance criteria use
test-after.

## Test Data Management

- Domain objects built **inline per test** (no shared fixtures that could mask drift).
- `tests/setup.ts` clears `localStorage`/cookies and restores mocks in `afterEach`.
- Clock frozen with `vi.setSystemTime` for month-total tests (no date flakiness).

## CI Integration

`.github/workflows/ci.yml` runs `npm run lint`, `npm run test:coverage`, `npm run build`
on push/PR. `vite.config.ts` sets `test.coverage.thresholds` (statements 90) so a drop below
the REQ-101 target **fails CI**. Open item: the `reporter` override is text-only and drops the
default html/json artifacts; and the coverage scope omits unimported files.

## Review Passes

- **Strategy review (`[STRATEGY]`):** not triggered (budget 3 < 15; non-security domain).
- **TST-spec review (`[TST-SPEC]`):** not triggered (16 TST identifiers < 20; no `quality_gap`).
- **TST implementation check (deterministic):** every declared TST resolves to a test in `tests/`; TST-012 automates this.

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
| REQ-101 | must | TST-008 | meta |
| REQ-102 | must | TST-012 | meta |

## Open items (from the round-2 review)

1. ~~Coverage scope (REQ-101 AC2)~~ — **fixed (RVW-024):** `coverage.include` now lists every `src/**/*.{ts,tsx}`; the table has no gap (`main.tsx` 0%).
2. **`monthTotal` bound test:** use a value that actually discriminates the fallback (`123456789012345.678`).
3. **`meta.test.ts`:** tighten the regex; resolve paths from `import.meta.url`; or replace with a behavioural check.
4. **1000-row render test:** reduce the count or raise its timeout (flake under coverage).
5. **`reporter`:** decide whether to retain html/json artifacts.
6. **`formatAmount` ≥1e23:** cap the accepted amount or format from the exact value.
7. **Capacity guard headroom:** reserve the cookie-attribute bytes; verify the write before clearing the legacy key.
8. **Row-vs-total divergence:** round consistently.
9. **Declared-but-unasserted edge cases:** add or drop (cookie-unsafe chars; 1e9 payload; invalid-id row; id-less delete).
10. **Delete-button accessibility:** distinguish the per-row accessible names.
