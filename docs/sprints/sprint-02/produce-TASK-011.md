---
gse:
  type: doc
  sprint: 2
  branch: gse/sprint-02/test/test-strategy
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [TASK-011]
    implements: [REQ-101, REQ-102]
---

# Produce Report — TASK-011

**Task:** Redo the test strategy — replace the sprint-1 retrofit with a real, approved strategy.
**Branch:** `gse/sprint-02/test/test-strategy` · **Commits (produce):** `4d44789`, `0a6ab1e`, `8899da5` · **fix:** `3c73065` + the round-2 fix series (`d6576f2` … `4685226`)
**Test evidence:** **TCP-002** (`test-reports/campaign-002.md`) — 104/104 green, 99.27% statements. *(Supersedes TCP-001's 69/69, 98.33% — see RVW-036.)*

## Delivered

| Change | File(s) |
|---|---|
| Coverage threshold enforced (REQ-101) | `vite.config.ts` |
| Worktree-aware coverage/test exclude | `vite.config.ts` |
| TST IDs wired into every declared test file | `tests/*` |
| Boundary + large-list assertions | `tests/expense.test.ts`, `tests/money.test.ts`, `tests/storage.test.ts` |
| Defect fix: `formatAmount` ≥1e21 | `src/money.ts` |
| Defect fix: `monthTotal` cent-rounding | `src/money.ts` |

## Inform-tier Decisions

1. `formatAmount` uses a `BigInt` decimal expansion for `≥1e21` (over `Intl.NumberFormat` — REQ-004 forbids locale; over a decimal library — new dependency).
2. ~~`formatAmount` throws `RangeError` on non-finite input~~ — **superseded (RVW-002/003):** it now returns the placeholder `'—'` and never throws (DEC-010).
3. `monthTotal` rounds to cents (`Math.round(total*100)/100`) rather than returning raw float drift.
4. ~~Coverage exclude made worktree-aware via a path check~~ — **superseded (RVW-042):** detection is now `.git`-is-a-file + a config-derived dir name.
5. ~~The ~1000-item assertion lives at the function/storage level only — the cookie cap makes it unreachable through the UI~~ — **superseded (RVW-011/038):** a 1000-row list IS reachable via the migration path; `Home` now caps the render at 200 rows.

*Accepted as-is by the learner at PRODUCE closure (2026-12-04); decisions #2, #4 and #5 were later reversed by the round-2 review and are marked superseded.*
