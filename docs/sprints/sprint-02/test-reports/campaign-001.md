---
gse:
  id: TCP-001
  type: test-campaign
  title: "Test Campaign — TASK-011 (test-strategy redo)"
  sprint: 2
  task: TASK-011
  status: done
  created: "2026-12-04"
  author: agent
  traces:
    derives_from: [TASK-011]
    implements: [REQ-101, REQ-102, REQ-004, REQ-007]
---

# Test Campaign — TASK-011

**Command:** `npm run test:coverage` (Vitest 4, jsdom)
**Result:** ✅ **69 passed / 0 failed** (10 files) — was 47 before this task
**Coverage:** statements **98.33%** (118/120), branches 91.78%, functions 100%, lines 100% — above the REQ-101 ≥ 90% target, now **enforced** by `coverage.thresholds`.

## What this task changed

| Change | Effect |
|---|---|
| Wired a `TST-NNN` reference into every declared test file | closes the "11 declared / 0 referenced" gap |
| Added boundary-amount assertions (`0.01`, `1e9`, `MAX_SAFE_INTEGER`, `Infinity`/`NaN`, `toFixed` overflow at `1e21`, float drift) | +22 assertions |
| Added a ~1000-item list assertion (storage capacity + `monthTotal`) | covers the large-list edge case |
| `formatAmount` — guard non-finite, expand `≥1e21` without exponential notation | fixes defect 1 |
| `monthTotal` — round the total to cents | fixes defect 2 |
| `vite.config.ts` — `coverage.thresholds.statements: 90`; worktree-aware exclude | enforces REQ-101; fixes 0% coverage inside worktrees |

## New/changed tests

| TST | New cases |
|---|---|
| TST-003 | very small (`0.01`), very large (`1e9`, `MAX_SAFE_INTEGER`) accepted; non-finite rejected |
| TST-004a | `0.01`; rounding `0.005`→`'0.01 €'`, `0.004`→`'0.00 €'`; `999999999.99`, `1e20`, `1e21`; non-finite throws |
| TST-004b | float drift `0.1 + 0.2` → `0.3`; ~1000-item sum |
| TST-007 | ~1000-item list refused (`reason: 'capacity'`), previous value intact |
| TST-001/002/002b/004c/005/006 | `TST-NNN` references added |

## Defects fixed (surfaced by the strategy)

1. `formatAmount(1e21)` returned `'1e+21 €'` (exponential) → now `'1000000000000000000000.00 €'`.
2. `monthTotal` returned raw float drift (`0.30000000000000004`) → now rounded to cents (`0.3`).

## Recommendations

- The 25 deferred MED/LOW findings (pool **TASK-009**) remain open — the green suite still does not exercise them.
- Schedule **TASK-010** (guardrail hardening) in a code-bearing sprint.
