---
gse:
  type: release
  sprint: 2
  branch: gse/sprint-02/integration
  traces:
    implements: [TASK-011]
  status: approved
  version: "0.1.1"
  tag: "v0.1.1"
  commit: "5cd692a"
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Release Notes — v0.1.1

## Overview

Sprint 2 redid the project's test strategy and made it real. The sprint-1 strategy was a retrofit mapping left in `status: draft`; this release replaces it with a designed, approved strategy (levels + edge cases per test), wires every declared TST into a test, enforces the ≥90% coverage target in CI, and fixes the defects the deeper tests surfaced. The sprint then went through a full second review and a fix pass that cleared all 30 findings.

## What's New

### Features

- **Designed, approved test strategy** — `docs/sprints/sprint-02/test-strategy.md`: a why, a level per test (unit / integration / acceptance / policy / meta), and an edge-case list per test (TASK-011, REQ-102).
- **REQ-004 display contract amended** — `formatAmount`/`monthTotal` behaviour is now specified (placeholder for non-finite, ≥1e21 expansion, cent rounding) (TASK-011, REQ-004).

### Improvements

- **Coverage target enforced in CI** — `vite.config.ts` `coverage.thresholds.statements: 90`; a drop below 90% now fails CI (REQ-101 AC3).
- **Every `src/` file in the coverage map** — `coverage.include` lists `src/**/*.{ts,tsx}`, so `main.tsx` appears (REQ-101 AC2).
- **TST ids wired into the tests** — all 16 declared TSTs resolve to a test; `TST-012` automates the fidelity check (REQ-102).
- **Per-row Delete buttons are distinguishable** to assistive tech; validation errors are tied to their field; the save-failure alert takes focus.
- **Exact worktree detection** in `vite.config.ts` (`.git`-is-a-file + config-derived dir name).

### Bug Fixes

- **`formatAmount(1e21)`** returned the exponential `'1e+21 €'` — now a plain decimal.
- **`monthTotal` float drift** — `0.1 + 0.2` now shows `0.30 €`, and the displayed total equals the sum of the displayed rows.
- **Render-crash path (RVW-002)** — an overflowing month total no longer throws; it renders a legible "total unavailable" message.
- **Capacity guard** now reserves cookie-attribute headroom, so a payload near the cap is not silently dropped.
- **Large lists** are capped at 200 rendered rows with a "showing N of M" note.
- **Route error boundary** added — a render throw degrades to a legible page, not a blank screen.

## Breaking Changes

_None — client-only app, no API or data-format change. Existing cookie/localStorage data is unaffected._

| Change | Migration Steps |
|--------|-----------------|
| — | — |

## Quality Summary

| Metric | Value |
|--------|-------|
| Test coverage | 99.27% statements (threshold 90, enforced) |
| Tests passed | 104 / 104 (13 files) |
| Review findings open | 1 LOW (RVW-054 — a commit-message count); 0 HIGH, 0 MEDIUM |
| Health score | 8.9 / 10 |
| Security findings | 0 HIGH open |

## Known Issues

| Issue | Severity | Workaround |
|-------|----------|------------|
| `formatAmount` shows the double's exact value for \|n\| ≥ 1e23 (not the typed decimal) | LOW | Documented + asserted; cap the amount or format from the exact value later |
| A migrated `localStorage` list over the cookie cap re-renders each load (200-row cap mitigates) | LOW | Delete rows; the cap keeps the paint responsive |
| RVW-054 — commit `4685226`'s message says "105/105" (actual 104) | LOW | Recorded in `review.md`; history not rewritten (AGENTS.md rule 6) |

## Dependencies

| Dependency | Version | Change |
|------------|---------|--------|
| vitest | ^4.1.12 | unchanged (pinned) |
| @vitest/coverage-v8 | ^4.1.12 | unchanged (pinned) |

## Installation / Upgrade

```bash
npm ci
npm run test:coverage   # 104 passing, ≥90% coverage enforced
npm run build
npm start               # serve the build on $PORT (default 3000)
```

## Contributors

- dominiksvozil (learner) · GSE-One agent (orchestrator + sub-agents)

## Sprint History

| Sprint | Goal | Items Completed |
|--------|------|-----------------|
| 1 | Retrofit GSE artefacts onto v0.1 (+ cookie persistence) | 8 TASKs, tag v0.1.0 |
| 2 | Redo the test strategy | 1 TASK (TASK-011), tag v0.1.1 |

## Notes

Sprint 2 was delivered as a single tests-only task, then re-reviewed in depth: a round-1 review (22 findings, cleared), a round-2 review (30 findings, cleared), and a strategy revision. Two self-observed `[AI-INTEGRITY]` findings (RVW-053, RVW-054) are recorded in `review.md`. The 25 deferred sprint-1 MED/LOW findings remain pooled as **TASK-009** (stabilization), and **TASK-010** (guardrail hardening) is also pooled.
