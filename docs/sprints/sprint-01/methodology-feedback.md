---
gse:
  type: methodology-feedback
  sprint: 1
  created: "2026-12-03"
  status: exported
---

# Sprint 1 — Methodology Feedback

<!-- Target: docs/sprints/sprint-01/methodology-feedback.md -->
<!-- Created by /gse:compound Axe 2 (Step 2.4, option 1 or 3). -->

## Summary

_One sprint (a full HUG → DELIVER cycle in a single session) produced 4 methodology observations across 4 themes. The headline theme is a **guardrail coverage gap**: the protect-main hook blocks `git commit` on `main` but not `git merge`, which allowed a premature merge onto `main` after a dirty-tree branch switch aborted. Route chosen: **local export**._

## Observations grouped by theme

### Theme 1: Guardrail coverage gap (`git merge` on main)

**Observation:** The `gse-guardrails` opencode plugin intercepts `git commit` on `main` (allowing only record-only commits) but does not intercept `git merge`. During DELIVER/FIX, a dirty working tree made `git switch gse/sprint-01/integration` abort; the following `git merge …` then executed on `main`, merging a feature branch prematurely (before REVIEW/DELIVER gates).

**Source:** conversation (`/gse:fix` → DELIVER), commit `c2c9be0`

**User quote:** *"do not defer, ask me again what to do"* (user wanted tighter control — the mishap reinforced it)

**Proposed improvement:** Extend the protect-main hook to `git merge`, `git cherry-pick`, and `git rebase` targets on `main`; require the same record-only exception list.

---

### Theme 2: Artefact-task overlap (retrofit planning)

**Observation:** The sprint goal was "retrofit GSE artefacts", so `/gse:plan` created TASK-001..005 bubble "write REQ/DES artefacts". Those artefacts were then produced by the **REQS** and **DESIGN** activities — PRODUCE had no code to write for them, and their declared branches (`gse/sprint-01/docs/*`) were never created.

**Source:** `docs/sprints/sprint-01/plan-summary.md`, `.gse/backlog.yaml`, conversation

**Proposed improvement:** When the sprint goal is an artefact retrofit, `/gse:plan` should recognise that REQ/DES/TST deliverables are satisfied by the LC02 activities and either omit such TASKs or mark them `satisfied_by: <activity>`.

---

### Theme 3: Evidence / toolchain drift in worktrees

**Observation:** Test evidence was first recorded against vitest **4.0.18** while `package.json`/lock pinned **4.1.12** — because the feature worktrees symlinked the main checkout's stale `node_modules`, and the canonical run was performed in the main checkout.

**Source:** RVW-004 (`docs/sprints/sprint-01/review.md`), test-strategist + Devil's Advocate reports

**Proposed improvement:** `/gse:produce` should `npm ci` (or verify the resolved tool versions) inside each worktree before recording evidence, and fail loudly on a manifest/lock/node_modules mismatch.

---

### Theme 4: Canonical-run automation

**Observation:** REVIEW and DELIVER's test-evidence guardrails tripped because `test_evidence` was never written: the agent ran `vitest` manually rather than through a single "canonical run" tool that writes `test_evidence` + a `TCP-` report. The agent had to hand-write both to unblock.

**Source:** conversation (REVIEW Step 0, DELIVER Step 1.5), `docs/sprints/sprint-01/test-reports/campaign-001.md`

**Proposed improvement:** Provide a first-class canonical-run invocation (e.g. `/gse:tests --run`) that always emits the `TCP-` campaign, updates `test_evidence` on every covered TASK, and refreshes health — so downstream guardrails see it.

---

## Totals

- **Observations collected:** 4
- **Themes produced:** 4
- **Severity split:** 1 HIGH / 3 MEDIUM / 0 LOW
- **Route chosen:** local export
- **Tickets proposed to upstream:** none (user chose local export)

## Next steps

- Share this file through any channel (email, chat, manual issue) with the GSE-One maintainers.
- Re-run `/gse:compound Axe 2` after a few sprints to check whether T1/T4 repeat (a repeat raises confidence it is a real methodology gap).
