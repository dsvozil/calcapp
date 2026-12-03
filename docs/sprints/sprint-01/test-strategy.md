---
gse:
  type: test
  sprint: 1
  branch: gse/sprint-01/integration
  status: draft
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-006, PLN-001]
    implements: [REQ-101]
    decided_by: [DEC-007]
---

# Test Strategy — Sprint 1

> **Retrofit note.** v0.1 already ships 41 tests (7 suites) at ~98.6% statement coverage.
> This strategy **maps** those tests to the new REQ artefacts and adds the two **policy tests**
> the design prescribes (DEC-007). It does not rewrite existing tests.

## Test Pyramid (domain: `web`)

| Level | Target share | Tooling | Runs in |
|---|---|---|---|
| **Unit** | ~60% | Vitest | local + CI |
| **Integration** | ~25% | Vitest + Testing Library (jsdom) | local + CI |
| **Acceptance / E2E** | ~10% | Vitest + `createMemoryRouter` (route-level) | local + CI |
| **Policy** | ~5% | Vitest (static scan) | local + CI |

*(Visual testing — Playwright — is not scheduled this sprint: TASK-008's UI is a warning banner; a full browser harness is disproportionate. Revisit when a real UI feature is scheduled.)*

## Coverage Targets

- **REQ-101:** statements for `src/` **≥ 90%** (current: 98.63%). Branch reported alongside.
- **Requirements coverage:** 100% of `must` REQs have ≥ 1 passing validation test (see matrix).
- **High-risk modules:** `src/storage.ts` (DEC-005) gets dedicated boundary tests (capacity + migration).

## Validation Tests (from REQS acceptance criteria)

| TST | Level | Validates | Exercises | Test file(s) |
|-----|-------|-----------|-----------|--------------|
| TST-001 | acceptance | REQ-001 | routes `/` and `/add`; mutual nav links | `tests/App.test.tsx` |
| TST-002 | integration | REQ-002 | labelled fields; `onAdd` called once; id generated once under StrictMode | `tests/ExpenseForm.test.tsx`, `tests/AddExpense.test.tsx` |
| TST-003 | unit | REQ-003 | accepts valid draft; rejects amount `0`/`-1`/`'abc'`, empty category, empty date; first-offender message | `tests/expense.test.ts` |
| TST-004 | unit + integration | REQ-004 | newest-first order; `formatAmount` → `'42.50 €'`; `monthTotal` per month; row format | `tests/money.test.ts`, `tests/Home.test.tsx` |
| TST-005 | integration | REQ-005 | empty state "No expenses yet" + `0.00 €` | `tests/Home.test.tsx` |
| TST-006 | integration | REQ-006 | delete with confirm→true removes one; confirm→false changes nothing | `tests/Home.test.tsx` |
| TST-007 | unit | REQ-007 | round-trip; missing/corrupt → `[]`; invalid rows dropped; **capacity guard** (NEW, TASK-008); **migration** (NEW, TASK-008) | `tests/storage.test.ts` |
| TST-008 | meta | REQ-101 | `test:coverage` ≥ 90% statements; no `src/` file missing from the report | CI (`ci.yml`) |

## Verification Tests (from DESIGN interfaces)

| TST | Level | Verifies (design) | Test file(s) |
|-----|-------|-------------------|--------------|
| TST-011 | unit | `validateExpense` total function; `SaveResult` union contract | `tests/expense.test.ts`, `tests/storage.test.ts` |

## Policy Tests (from DESIGN / DECISIONS — DEC-007)

| TST | Level | Enforces | Rule |
|-----|-------|----------|------|
| TST-009 | policy | DEC-007 | `src/expense.ts`, `src/money.ts`, `src/storage.ts` must not import `react`/`react-dom` or page/form modules (allow-list scan) |
| TST-010 | policy | design § Dependency Graph | no circular imports among `src/` modules |

> Both policy tests are **NEW** (TASK-005/TASK-006 deliver them). Fast, static, deterministic; failure names the file + rule + a fix hint.

## Test Data Management

- Domain objects built inline per test (no shared fixtures that could mask drift).
- `tests/setup.ts` clears `localStorage` and restores mocks in `afterEach`; TASK-008 extends this to **cookies**.
- Clock frozen with `vi.setSystemTime` for month-total tests (no date flakiness).

## CI Integration

`.github/workflows/ci.yml` already runs `npm run lint`, `npm run test:coverage`, `npm run build` on push/PR. Sprint 1 adds the two policy tests to the same run. *(Note: REQ-101's "checked in CI" claim remains unenforced by a threshold — accepted in DEC-004.)*

## Review Passes

- **Strategy review (`[STRATEGY]`):** auto-trigger requires a security-sensitive domain or `complexity_budget > 15`. Sprint budget = 14 → **not triggered**.
- **TST-spec review (`[TST-SPEC]`):** auto-trigger requires ≥ 20 TSTs or a `quality_gap`. This sprint declares 10 → **not triggered**.

## Requirements Coverage Matrix

| REQ | Priority | TST(s) | Status |
|-----|----------|--------|--------|
| REQ-001 | must | TST-001 | draft |
| REQ-002 | must | TST-002 | draft |
| REQ-003 | must | TST-003 | draft |
| REQ-004 | must | TST-004 | draft |
| REQ-005 | must | TST-005 | draft |
| REQ-006 | must | TST-006 | draft |
| REQ-007 | must | TST-007, TST-011 | draft |
| REQ-101 | must | TST-008 | draft |
