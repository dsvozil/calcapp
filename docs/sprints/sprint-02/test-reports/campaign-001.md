---
gse:
  id: TCP-001
  type: test-campaign
  title: "Test Campaign — TASK-011 (test-strategy redo)"
  sprint: 2
  task: TASK-011
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [TASK-011]
    implements: [REQ-101, REQ-102, REQ-004, REQ-007]
---

# Test Campaign — TASK-011

**Command:** `npm run test:coverage` (Vitest 4, jsdom)
**Result:** ✅ **75 passed / 0 failed** (12 files)
**Baseline (before TASK-011, integration commit `fad1e2c`):** 54 passed / 10 files — verified by re-running the suite on that tree. *(The sprint-1 report's 50/8 is stale.)*
**Coverage:** statements **98.36%** (120/122), branches 94.66%, functions 100%, lines 100% — above the REQ-101 ≥ 90% target, now **enforced** by `coverage.thresholds`.

## Per-file coverage (RVW-018 — REQ-101 AC2)

| File | % Stmts | % Branch | Uncovered lines |
|---|---|---|---|
| `src/App.tsx` | 100 | 100 | — |
| `src/ExpenseForm.tsx` | 100 | 100 | — |
| `src/expense.ts` | 100 | 100 | — |
| `src/money.ts` | 100 | 100 | — |
| `src/storage.ts` | 98 | 91.42 | 32, 97, 112 |
| `src/pages/AddExpense.tsx` | 100 | 100 | — |
| `src/pages/Home.tsx` | 94.44 | 87.5 | 21 |

Every `src/` file appears in the table (the `text` reporter is configured with `skipFull: false`).

## What this task changed

| Change | Effect |
|---|---|
| Wired a `TST-NNN` reference into **every** declared test | closes the "declared / 0 referenced" gap (TST-007b, TST-008, TST-011 added) |
| Added boundary-amount assertions (`0.01`, `1e9`, `MAX_SAFE_INTEGER`, `Infinity`/`NaN`, `toFixed` overflow at `1e21`, negative-large, float drift) | +21 assertions |
| Added a byte-exact capacity assertion and a large-list **render** test (legacy migration path) | covers the large-list edge case honestly |
| `formatAmount` — returns the placeholder `'—'` on non-finite (never throws); expands `≥1e21` by magnitude | fixes RVW-002/003/015 |
| `monthTotal` — cent-rounds only within the safe-integer bound; returns the raw finite sum beyond | fixes RVW-005 |
| `vite.config.ts` — `coverage.thresholds.statements: 90`; location-derived worktree exclude; `skipFull:false` reporter | enforces REQ-101; fixes RVW-009/018 |
| New `tests/contracts.test.ts` (TST-011) and `tests/meta.test.ts` (TST-008) | fixes RVW-001 |

## New/changed tests

| TST | New cases |
|---|---|
| TST-003 | very small (`0.01`), very large (`1e9`, `MAX_SAFE_INTEGER`) accepted; non-finite rejected (`%s` labels) |
| TST-004a | `0.01`; rounding `0.005`→`'0.01 €'`, `0.004`→`'0.00 €'`; `999999999.99`, `1e20`, `1e21`; negative-large; non-finite → `'—'` |
| TST-004b | float drift `0.1 + 0.2` → `0.3`; large-sum precision bound |
| TST-004c | large list (1000 rows) **rendered** via the legacy-migration path |
| TST-007 | byte-exact capacity boundary (accept at cap, refuse one over) |
| TST-007b | `capacity.test.tsx` relabelled from TST-007 |
| TST-008 | new meta-test: threshold configured + CI runs coverage |
| TST-011 | new contract test: `validateExpense` total function; `SaveResult` union |

## Defects fixed (surfaced by the strategy and review)

1. `formatAmount(1e21)` returned `'1e+21 €'` (exponential) → now `'1000000000000000000000.00 €'`.
2. `monthTotal` returned raw float drift (`0.30000000000000004`) → rounded to cents (`0.3`) within the safe bound.
3. **RVW-002** — `monthTotal` overflow + `formatAmount` throw blanked the dashboard → placeholder + bounded rounding; no render path throws.

## Recommendations

- The 25 deferred MED/LOW findings (pool **TASK-009**) remain open — the green suite still does not exercise them.
- Schedule **TASK-010** (guardrail hardening) in a code-bearing sprint.
