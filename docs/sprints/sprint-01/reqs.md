---
gse:
  type: requirement
  sprint: 1
  branch: gse/sprint-01/integration
  elicitation_summary: >
    Retrofit sprint. Elicitation was inverted: instead of asking the learner to describe needs
    from scratch, the agent derived the v0.1 behavioural themes from README.md and docs/plan.md
    and asked the learner to confirm/correct them. Learner confirmed the 7 functional themes and
    supplied one measurable NFR (test coverage ≥ 90% statements for src/).
  traces:
    derives_from: [PLN-001]
    decided_by: [DEC-002, DEC-003]
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
---

# Requirements — Sprint 1

> ID convention: REQ-001..REQ-099 for functional requirements, REQ-101..REQ-199
> for non-functional requirements. The `type` field per REQ remains authoritative.

> **Retrofit note.** These requirements describe behaviour that already exists in v0.1
> (`src/`, `tests/`). They establish the traceability root the project was missing. Each
> acceptance criterion is written to be checkable against the existing test suite and code.

## Functional Requirements

### REQ-001 — Two pages with navigation

- **Type:** functional
- **Actor:** the app user
- **Capability:** navigate between a Dashboard page (`/`) and an Add Expense page (`/add`)
- **Rationale:** separate viewing from data entry; give the app a navigable structure
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the routes mounted in a `createMemoryRouter`, when I request `/add`, then the heading "Add Expense" is shown.
  2. Given any page, then it offers links "Dashboard" (`/`) and "Add Expense" (`/add`).
- **Traces:** derives_from (TASK-001, TASK-004) | tested_by (TST-001)

### REQ-002 — Add an expense

- **Type:** functional
- **Actor:** the app user
- **Capability:** record an expense via a labelled form (amount, category, date)
- **Rationale:** the primary data-entry action of the app
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given the form is rendered, then amount, category and date are exposed as labelled fields.
  2. Given fields `42.5` / `Food` / `2026-11-10`, when I submit, then `onAdd` is called once with exactly those values.
  3. Given a successful submit from `/add`, then the app is at `/` and exactly one matching expense is stored (id generated in the submit handler so StrictMode's double render does not duplicate it).
- **Traces:** derives_from (TASK-004) | tested_by (TST-002)

### REQ-003 — Expense validation

- **Type:** functional
- **Actor:** the app user
- **Capability:** reject invalid expense input with a clear, first-offender message
- **Rationale:** prevent corrupt or meaningless data entering the store
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `{42.5, 'Food', '2026-11-10'}`, then `validateExpense` accepts it.
  2. Given amount `0`, `-1` or `'abc'`, an empty category, or an empty date, then `validateExpense` rejects it and returns a message for the first offending field.
  3. Given a rejected field, then the form marks it `aria-invalid` and shows the message.
- **Traces:** derives_from (TASK-001) | tested_by (TST-003)

### REQ-004 — Dashboard list and month total

- **Type:** functional
- **Actor:** the app user
- **Capability:** view all expenses newest-first, with the total for the current calendar month
- **Rationale:** the core value of a budget tracker — see what was spent
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `42.50 Food` dated this month and `7.50 Transport` dated last month, then the list shows both newest-first and the total is `42.50 €`.
  2. Given `formatAmount(42.5)`, then the result is `'42.50 €'` (plain `toFixed`, no locale/narrow no-break spaces).
  3. Given `monthTotal(expenses, '2026-11')`, then only that month's expenses are summed.
  4. Given a stored expense, then its row renders as `<amount> — <category> — <date>` (e.g. `42.50 € — Food — 2026-11-10`). *(Added per RQ-003.)*
- **Traces:** derives_from (TASK-002, TASK-004) | tested_by (TST-004)

### REQ-005 — Empty state

- **Type:** functional
- **Actor:** the app user
- **Capability:** see a clear message when there is nothing to show
- **Rationale:** avoid a blank/ambiguous screen on first use
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given no stored expenses, then the dashboard reads "No expenses yet" and the total is `0.00 €`.
- **Traces:** derives_from (TASK-002, TASK-004) | tested_by (TST-005)

### REQ-006 — Delete an expense with confirmation

- **Type:** functional
- **Actor:** the app user
- **Capability:** remove a single expense after confirming
- **Rationale:** correct data-entry mistakes without clearing everything
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `window.confirm` stubbed to `true`, when I delete an expense, then only that expense is removed from the list and from storage, and the total updates.
  2. Given `window.confirm` stubbed to `false`, then the list, total and storage are unchanged.
- **Traces:** derives_from (TASK-004) | tested_by (TST-006)

### REQ-007 — Persistence and load-time validation

- **Type:** functional
- **Actor:** the app user
- **Capability:** have expenses persist across reloads **in a browser cookie** (per DEC-005, superseding v0.1's localStorage), with corrupted data handled safely
- **Rationale:** the app is single-user and offline; durability without a server. Cookie chosen by the learner at DESIGN (DEC-005) — capacity-limited.
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `saveExpenses()` writes a list, then `loadExpenses()` returns exactly that list from the cookie.
  2. Given a missing cookie (or corrupt cookie value), then `loadExpenses()` returns `[]`.
  3. Given stored rows that fail validation, then the invalid rows are dropped on load rather than breaking the page.
  4. Given the stored cookie payload approaches 4 KB, then the app surfaces a warning rather than silently dropping data *(capacity guard, per DEC-005)*.
- **Traces:** derives_from (TASK-003, TASK-008) | tested_by (TST-007, TST-011)

## Non-Functional Requirements

### REQ-101 — Test coverage (Maintainability)

- **Type:** non-functional
- **Category:** maintainability
- **Metric:** statement coverage of `src/`
- **Target:** ≥ 90% statements (with branch coverage reported alongside)
- **Measurement:** `npm run test:coverage` (Vitest v8 provider); threshold checked in CI
- **Priority:** Must
- **Acceptance Criteria:**
  1. Given `npm run test:coverage`, then statements for `src/` are ≥ 90%.
  2. Given the coverage report, then no `src/` file is absent from the table.
- **Traces:** derives_from (TASK-006) | tested_by (TST-008)

## Traceability Matrix

| Req ID  | Design | Tests | Status |
|---------|--------|-------|--------|
| REQ-001 | — | TST-001 | approved |
| REQ-002 | — | TST-002 | approved |
| REQ-003 | — | TST-003 | approved |
| REQ-004 | — | TST-004 | approved |
| REQ-005 | — | TST-005 | approved |
| REQ-006 | — | TST-006 | approved |
| REQ-007 | — | TST-007, TST-011 | approved |
| REQ-101 | — | TST-008 | approved |

> **Retrofit traceability note (RQ-004).** For this retrofit, the direction is inverted:
> TASKs derive from existing code, and the REQs formalise it. The `tested_by` slots and both
> matrix columns are filled by the TESTS activity — **DELIVER's guardrail requires REQ→TST
> coverage for every `must` requirement**, so an empty matrix is a DELIVER blocker, not a
> cosmetic gap.

## Quality Coverage Matrix

_Results of the ISO 25010-inspired quality assurance checklist (Step 7 of `/gse:reqs`)._

| Quality Dimension | Covered? | Requirements | Gaps / Deferred |
|-------------------|----------|--------------|-----------------|
| Performance       | ✗        | —            | No performance NFR (offline, single-user — acknowledged acceptable for MVP) |
| Security          | ✗        | —            | No security NFR (no server, no auth, no secrets in v0.1 — acknowledged acceptable) |
| Reliability       | ◐        | REQ-007      | Data integrity on corrupt storage covered; no uptime target (client-only — N/A) |
| Usability         | ◐        | REQ-003      | Error messages + `aria-invalid` covered; no onboarding requirement |
| Maintainability   | ✓        | REQ-101      | Coverage ≥ 90% target defined and measurable |
| Accessibility     | ◐        | REQ-003      | Labelled fields + `aria-invalid`; full WCAG target not set (deferred) |
| Compatibility     | ✗        | —            | No browser/platform matrix (deferred) |

> **Re-entry trigger (RQ-005).** Re-evaluate the Performance, Security and Accessibility NFRs
> if v0.2 introduces a server, authentication, or a bundle-size budget. Deferral is valid only
> while the app stays offline, single-user and no-network.

## Open Questions

_Questions that need resolution before requirements are finalized. Structured entries auto-consumed by the **activity-entry scan** (spec P6); resolution fields stay empty until the question is resolved._

- **OQ-001** — Should the coverage target apply to all of `src/` or only to files touched by this sprint?
  - resolves_in: DESIGN
  - impact: behavioral
  - status: resolved
  - raised_at: REQ-101
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "All of src/ — a project-wide ≥ 90% statement floor (matches REQ-101's wording)."
  - answered_by: user
  - confidence: Verified
  - traces: [REQ-101]

- **OQ-002** — How should the traceability matrix be kept current — manually at REVIEW, or generated from test annotations?
  - resolves_in: DESIGN
  - impact: cosmetic
  - status: resolved
  - raised_at: REQ-001
  - resolved_at: "2026-12-03"
  - resolved_in: DESIGN
  - answer: "Manual update at REVIEW (matrix is small; no test-annotation tooling overhead)."
  - answered_by: user
  - confidence: Verified
  - traces: [REQ-001]
