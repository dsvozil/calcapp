---
gse:
  type: compound
  sprint: 1
  branch: gse/sprint-01/integration
  status: done
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [PLN-001, TASK-001..008]
    implements: [REQ-001..007, REQ-101]
---

# Compound — Sprint 1

## Axe 1 — Project Capitalization

### What Went Well
- **TDD discipline held** — TASK-008 and the RVW-001/002 fixes each started with a failing test committed *before* the code (`8feca89` red → `da29eac` green).
- **Parallel review earned its keep** — 6 perspectives + Devil's Advocate found **2 execution-confirmed load-crashes** (RVW-001/002) that the green 96%-coverage suite never caught. Green tests ≠ correct code.
- **Honest decision journal** — DEC-005 (cookie, user's choice against advice), DEC-008 (accepted risk) are recorded with consequence horizons; the Devil's Advocate credited genuine non-complaisance (5/5 Gates shaped against the agent's recommendation).

### What Could Be Improved
- **Task ⇄ activity overlap.** TASK-001..005 ("write REQ/DES artefacts") were already satisfied by the REQS/DESIGN activities — PRODUCE produced no code for them. Planning *artefact-production* as TASKs duplicates the lifecycle activity.
- **Branch management.** A dirty working tree made `git switch` abort; the fallback `git merge` then ran on `main` (premature merge). Root cause: switching branches without a clean tree.
- **Evidence tooling drift.** Test evidence initially ran against `node_modules` vitest 4.0.18 while the lock pinned 4.1.12 (worktrees symlinked the stale tree) — RVW-004.

### Patterns Discovered
- **Cookie store with a result contract:** `saveExpenses() → { ok } | { ok:false; reason:'capacity' }` + write-time length pre-check + one-shot legacy migration (clear source only after a verified write). Reusable for any size-bounded client store.
- **Framework-free domain boundary enforced by a policy test** (allow-list scan) — cheap, fast, catches accidental React coupling.

### Best Practices Confirmed
- Single validation source (`validateExpense`) reused by form *and* load (DEC-006) — no rule drift.
- Record-only commits on the main line (`.gse/`, `docs/sprints/`) via the guardrail's sanctioned exception.

### Learning Notes Generated
- LRN-001 (LC01 — understanding before building) · LRN-002 (PLAN sizing/budget) · LRN-003 (acceptance criteria ARE the tests).

### Technical Debt
- **25 open MEDIUM/LOW review findings** (RVW-007..031) — banner duplication, error-focus management, migration edge cases, contract drift. → seed a **stabilization sprint**.
- Cookie capacity (~4 KB) remains a design limit (accepted, DEC-005).

## Axe 2 — Methodology Capitalization

**Observations collected: 4 → 4 themes.**

| # | Theme | Observation (source) | Severity | Proposed improvement |
|---|-------|----------------------|----------|----------------------|
| T1 | artefact-task overlap | Planned REQ/DES/TST tasks (TASK-001..005) were delivered by the REQS/DESIGN activities; PRODUCE had no code for them (plan-summary, conversation) | MEDIUM | `/gse:plan` should recognise an artefact-retrofit goal and mark such TASKs as activity-satisfied, or omit them |
| T2 | guardrail coverage gap | The `gse-guardrails` plugin blocks `git commit` on `main` but **not `git merge`** — a dirty-tree `git switch` abort led to a premature merge onto `main` (conversation) | HIGH | Extend the protect-main hook to `git merge`/`git cherry-pick` on `main` |
| T3 | evidence/toolchain drift | Test evidence ran on vitest 4.0.18 while the lock said 4.1.12 — worktrees symlinked the main `node_modules` (RVW-004) | MEDIUM | `/gse:produce` should run `npm ci` per worktree (or verify resolved versions) before recording evidence |
| T4 | canonical-run automation | Review/DELIVER guardrails tripped because `test_evidence` was never written (tests were run manually, not via the canonical run) | MEDIUM | The canonical test run should be invokable as a single tool that writes `test_evidence` + TCP automatically |

**Route chosen:** **local export only** → `docs/sprints/sprint-01/methodology-feedback.md` (no GitHub tickets). 4 observations / 4 themes; 1 HIGH (T2 guardrail gap), 3 MEDIUM.

## Axe 3 — Competency Capitalization

**Competency map updated** (`profile.yaml`): `lc01-understanding-before-building` (explained), `plan-complexity-budget` (explained), `acceptance-criteria-are-tests` (explained/deep — LRN-003).

**Skills demonstrated:** drove 5 Gated decisions against the agent's recommendation (cookies, over-budget ×2, accepting findings, keeping the merge); reasoned about capacity/security trade-offs.

**Gaps revealed:** none blocking.

**Proactive LEARN proposals:**
1. **Cookie vs localStorage vs IndexedDB** — when each is appropriate (you chose cookies; the trade-offs are worth consolidating).
2. **Git worktrees in practice** — what they are, and the dirty-tree pitfall that bit us (T2).
3. **The parallel review model** — how 6 perspectives + Devil's Advocate surface what tests miss.

## Summary

- Patterns documented: **2** · Lessons learned: **4** · Methodology proposals: **4** · Learning notes: **3**

## Integration (`/gse:integrate`)

- **Axe 1:** tech debt routed to the backlog pool → **TASK-009** (stabilization, 5 pts), **TASK-010** (guardrail hardening, 1 pt).
- **Axe 2:** local export only — no tickets submitted; `.gse/compound-tickets-draft.yaml` absent (nothing to consume).
- **Axe 3:** accepted LEARN goals persisted in `profile.yaml → dimensions.learning_goals`; competency map updated (LRN-004/005/006).
