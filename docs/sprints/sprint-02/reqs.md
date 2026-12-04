---
gse:
  type: requirement
  sprint: 2
  branch: gse/sprint-02/integration
  elicitation_summary: >
    Carry-forward sprint. No new functional requirements: sprint 2 re-does the test strategy for
    the already-delivered v0.1 (PLN-002, DEC-009). The v0.1 requirements (REQ-001..REQ-007,
    REQ-101) remain the governing requirements; this document re-affirms them and records the
    one sprint-specific requirement — that the test strategy covers them and enforces REQ-101.
  traces:
    derives_from: [PLN-002]
    decided_by: [DEC-009]
  status: approved
  created: "2026-12-04"
  updated: "2026-12-04"
---

# Requirements — Sprint 2

> **Carry-forward note.** Sprint 2 adds no user-facing behaviour. Its single task (TASK-011)
> redoes the test strategy for the app delivered in v0.1. Rather than invent new requirements,
> this document **carries the v0.1 requirements forward** as the specification the sprint's test
> work must satisfy. The authoritative text lives in `docs/sprints/sprint-01/reqs.md`; the
> acceptance criteria below are the ones the sprint-2 tests verify.

> ID convention: REQ-001..REQ-099 functional, REQ-101..REQ-199 non-functional (unchanged).

## Functional Requirements (carried forward)

| REQ | Title | Priority | Verified by (sprint 2) |
|-----|-------|----------|------------------------|
| REQ-001 | Two pages with navigation | Must | TST-001 |
| REQ-002 | Add an expense | Must | TST-002, TST-002b |
| REQ-003 | Expense validation | Must | TST-003 |
| REQ-004 | Dashboard list and month total | Must | TST-004a/b/c |
| REQ-005 | Empty state | Must | TST-005 |
| REQ-006 | Delete an expense with confirmation | Must | TST-006 |
| REQ-007 | Persistence and load-time validation | Must | TST-007, TST-007b, TST-011 |

The full acceptance criteria for REQ-001..REQ-007 are unchanged from `sprint-01/reqs.md` and are
the criteria the sprint-2 test strategy derives its tests from — **except REQ-004**, amended below.

### REQ-004 amendment (sprint 2 — RVW-035)

The display contract changed with **DEC-010**; REQ-004 now carries these acceptance criteria in
addition to the sprint-1 ones:

1. Given a **non-finite** amount, `formatAmount` renders the placeholder `'—'` (never throws).
2. Given an amount **≥ 1e21**, `formatAmount` renders a plain decimal (never exponential).
3. Given a sum **beyond `MAX_SAFE_INTEGER / 100`**, `monthTotal` returns the raw sum (which may be `±Infinity`).
4. The **displayed total equals the sum of the displayed (cent-rounded) rows**.

### REQ-101 — Test coverage (Maintainability) — the sprint's governing NFR

- **Type:** non-functional
- **Category:** maintainability
- **Metric:** statement coverage of `src/`
- **Target:** ≥ 90% statements (branch reported alongside)
- **Measurement:** `npm run test:coverage` (Vitest v8); **threshold enforced in CI**
- **Rationale:** Why — statement coverage is the maintainability signal for a single-developer, offline project with no external consumers; a floor makes "enough tests" objective rather than a feeling.
- **Actor:** the developer.
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `npm run test:coverage`, then statements for `src/` are ≥ 90%.
  2. Given the coverage report, then no `src/` file is absent from the coverage map (the report lists every `src/` file).
  3. Given a coverage drop below 90%, then **CI fails** (threshold in `vite.config.ts`) — this sprint closes the RQ-001 / DEC-004 gap where CI only *reported*.
- **Traces:** derives_from (TASK-006) | implements (sprint 2): **TASK-011** | tested_by (TST-008)

## Sprint-2 requirement

### REQ-102 — Test strategy fidelity (Maintainability)

- **Type:** non-functional
- **Category:** maintainability
- **Description:** The project's test strategy must be a designed, approved document that classifies every test by level (unit / integration / acceptance / policy), enumerates its edge cases (including boundary amounts and large lists), and traces every `must` REQ to at least one test.
- **Rationale:** Why — an approved, level-classified strategy makes test intent auditable and pins the edge-case envelope; without it (as in the sprint-1 retrofit) a green suite can still hide broken paths.
- **Actor:** the developer.
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `docs/sprints/sprint-02/test-strategy.md`, then it is `status: approved` and every TST it declares is referenced by a test in `tests/`.
  2. Given the strategy, then each of the eight carried-forward REQs (REQ-001..REQ-007, REQ-101) is traced to at least one test with its level named; REQ-102 is verified by the strategy's approval status and the deterministic TST-implementation check.
  3. Given the boundary edge cases (small/large/non-finite amounts, large lists), then they are declared in the strategy and covered by assertions.
- **Traces:** derives_from (PLN-002, GAP-06) | implements (sprint 2): **TASK-011** | tested_by (TST-008)

## Traceability Matrix

| Req ID  | Priority | Tests (sprint 2) | Status |
|---------|----------|------------------|--------|
| REQ-001 | Must | TST-001 | approved |
| REQ-002 | Must | TST-002, TST-002b | approved |
| REQ-003 | Must | TST-003 | approved |
| REQ-004 | Must | TST-004a/b/c | approved |
| REQ-005 | Must | TST-005 | approved |
| REQ-006 | Must | TST-006 | approved |
| REQ-007 | Must | TST-007, TST-007b, TST-011 | approved |
| REQ-101 | Must | TST-008 | approved |
| REQ-102 | Must | TST-008 | approved |

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (REQS Step 7). **Carried forward from `sprint-01/reqs.md`** — no new NFRs were elicited this sprint; the rows are carried forward, with the **Maintainability** row updated for REQ-102 and coverage enforcement. (RVW-006 / RVW-051.)_

| Quality Dimension | Covered? | Requirements | Gaps / Deferred |
|-------------------|----------|--------------|-----------------|
| Performance       | ✗        | —            | No performance NFR (offline, single-user — acknowledged acceptable for MVP) |
| Security          | ✗        | —            | No security NFR (no server, no auth, no secrets — acknowledged acceptable) |
| Reliability       | ◐        | REQ-007      | Data-integrity on corrupt storage covered; no uptime target (client-only — N/A) |
| Usability         | ◐        | REQ-003      | Error messages + `aria-invalid` covered; no onboarding requirement |
| Maintainability   | ✓        | REQ-101, REQ-102 | Coverage ≥ 90% target defined, measurable and now enforced; strategy fidelity required |
| Accessibility     | ◐        | REQ-003      | Labelled fields + `aria-invalid`; full WCAG target not set (deferred) |
| Compatibility     | ✗        | —            | No browser/platform matrix (deferred) |

> **Re-entry trigger.** Re-evaluate Performance, Security and Accessibility NFRs if a server, authentication, or a bundle-size budget is introduced.

## Open Questions

_None — no new elicitation this sprint. The two sprint-1 open questions (OQ-001, OQ-002) are resolved._
