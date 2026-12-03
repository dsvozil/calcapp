---
gse:
  type: release
  sprint: 1
  branch: gse/sprint-01/integration
  traces:
    implements: [TASK-001, TASK-002, TASK-003, TASK-004, TASK-005, TASK-006, TASK-007, TASK-008]
  status: approved
  version: "0.1.0"
  tag: "v0.1.0"
  commit: "33354d6"
  created: "2026-12-03"
  updated: "2026-12-03"
---

# Release Notes — 0.1.0

## Overview

Sprint 1 was a **retrofit**: it put a GSE-One traceability root (REQ/DES/TST) on the already-delivered CalcApp v0.1, then — at the learner's explicit choice (DEC-005) — migrated persistence from `localStorage` to a bounded browser cookie with a capacity guard and a one-time migration. The parallel review (6 perspectives + Devil's Advocate) raised 31 findings; the 6 HIGH were resolved in FIX.

## What's New

### Features

- **REQ/DES/TST traceability root** — 8 requirements, architecture document, 11 TSTs (TASK-001…006; REQ-001…007, REQ-101)
- **Cookie-backed persistence** — `calcapp.expenses` cookie with `Path=/; SameSite=Strict; Max-Age=90d` (+ `Secure` on HTTPS), a ~4 KB capacity guard, and one-shot `localStorage`→cookie migration (TASK-008, REQ-007, DEC-005)
- **Capacity warning UI** — advisory `role="status"` banner near capacity; a `role="alert"` on a refused save that keeps the user on `/add` (REQ-007 AC4)

### Improvements

- **Framework-free domain boundary** enforced by a policy test (DEC-007)
- **REQ→test traceability matrix** populated in `reqs.md`
- **Data integrity:** load-time rows are validated by the same `validateExpense` as the form (DEC-006)

### Bug Fixes

- **RVW-001** — non-string `date` in stored JSON no longer crashes `loadExpenses()` (was `TypeError: input.date.trim is not a function`)
- **RVW-002** — malformed percent-encoded cookie no longer throws (`URIError`); returns `[]`
- **RVW-003** — cookie `Max-Age` added (was a session cookie despite the design)
- **RVW-004** — test toolchain reconciled (`npm ci`): vitest 4.1.12, `npm audit` 0 vulnerabilities

## Breaking Changes

| Change | Migration Steps |
|--------|-----------------|
| Persistence moved from `localStorage` to a cookie | Automatic: on first load, existing `calcapp.expenses` localStorage data is imported into the cookie, then the legacy key is cleared (only after a verified write) |

## Quality Summary

| Metric | Value |
|--------|-------|
| Test coverage (src/ statements) | 96.19% |
| Tests passed | 50 / 50 |
| Review findings open | 13 (MEDIUM/LOW) — deferred to a stabilization sprint |
| Health score | 5.9 / 10 (at review) |
| Security findings | 0 HIGH; 3 MEDIUM (SEC-001/002/003) mitigated or accepted (DEC-005) |

## Known Issues

| Issue | Severity | Workaround |
|-------|----------|------------|
| 13 MEDIUM review findings (banner duplication, focus management, migration edge cases, …) | MEDIUM | Deferred to a stabilization sprint (coach advice) |
| Cookie transmitted on every request → log exposure once deployed (SEC-002) | MEDIUM | Ensure the host does not log `Cookie` headers (DEC-005) |

## Dependencies

| Dependency | Version | Change |
|------------|---------|--------|
| vitest | ^4.1.12 | bumped (was ^4.0.18) — clears a CRITICAL advisory |
| @vitest/coverage-v8 | ^4.1.12 | bumped |

## Installation / Upgrade

```bash
npm ci
npm run dev     # http://localhost:5173
```

## Contributors

- dominiksvozil (learner) · GSE-One agent

## Sprint History

| Sprint | Goal | Items Completed |
|--------|------|-----------------|
| 1 | Retrofit GSE artefacts onto v0.1 (+ cookie persistence, DEC-005) | 8 TASKs, 14/10 pts |

## Notes

The cookie choice was the learner's, taken against the agent's recommendation after an explicit P8/P15 consequence analysis (DEC-005). The DEVIL'S ADVOCATE pass credited the agent for pushing back and flagged that the code had drifted from its own documentation (RVW-001/002) — both fixed before delivery.
