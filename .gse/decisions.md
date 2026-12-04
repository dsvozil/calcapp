# Decision Journal

<!-- Append DEC-NNN entries below. Gate/Inform: full format. Auto-tier: logged in decisions-auto.log. -->
<!-- Target: .gse/decisions.md -->
<!-- This is the AUTHORITATIVE format — spec §11 and activities reference this template. -->

## Format

Each DEC-NNN entry follows this canonical structure. The `sprint:` field is REQUIRED — it lets `/gse:compound` Axis 2 filter entries by sprint.

### DEC-NNN — <Short title>

- **Sprint:** {NN}                           <!-- integer sprint number; `null` for pre-sprint-1 decisions (e.g., Intent Capture, Adopt Mode choices) -->
- **Type:** scope-shaping | architectural | methodology-deviation | behavioral | cosmetic
- **Tier:** Gate | Inform | Auto             <!-- per spec §P7 — Risk-Based Decision Classification -->
- **Date:** YYYY-MM-DD
- **Decision:** <what was decided, one sentence>
- **Context:** <why this decision was needed — the situation that prompted it>
- **Options considered:** <if Tier=Gate: list the options presented to the user; otherwise: "not applicable (Inform/Auto tier)">
- **Excluded alternative:** <choice-Gates with P8 consequence analysis only: the credible option deliberately NOT offered + exclusion reason (spec §P8 — anti-framing rule); omit this line otherwise>
- **Rationale:** <why this option was chosen — link to requirements, constraints, or trade-offs>
- **Consequences:** <P8 consequence horizons — impact on scope, time, cost, quality, security, reversibility>
- **Traces:** derives_from: [OQ-NNN | REQ-NNN | DES-NNN | ...]   <!-- optional, list of related artefact IDs -->

<!-- Begin DEC entries below this line. Entries are appended chronologically. -->

### DEC-001 — Lifecycle mode: Full

- **Sprint:** null
- **Type:** methodology-deviation
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Adopt Full lifecycle mode for CalcApp.
- **Context:** First `/gse:go` after GSE-One installation — no sprint defined yet, so the orchestrator ran the 7-signal complexity assessment to pick a mode.
- **Options considered:** (1) Full [recommended] — CI/CD + Dockerfile + existing test suite match the Full artefact set. (2) Lightweight — no CI/persistence/multi-component ceremony. (3) Discuss.
- **Rationale:** The CI/CD signal (`Dockerfile`, `.github/workflows/ci.yml`) fires the Full rule directly; the project also ships a real test suite with coverage, which Full-mode's REQS→TESTS→REVIEW→COMPOUND chain is built to exploit. Lightweight would drop design/review/compound artefacts the project can use.
- **Consequences:** More ceremony per sprint (reqs/design/tests/review/compound artefacts, worktree isolation, complexity budget). Higher traceability and review coverage. Reversible at any `/gse:go` (mode can be downgraded/upgraded).
- **Traces:** derives_from: [INT-calcapp (implicit — existing codebase)]

### DEC-002 — Sprint 1 goal: retrofit GSE artefacts onto v0.1

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Sprint 1 retrofits REQ/DES/TST artefacts onto the already-delivered v0.1 rather than building a new user-facing feature.
- **Context:** The project was adopted (not greenfield), so no intent artefact seeded the backlog. ASSESS found v0.1 functionally complete (8/8 goals, 41 tests, 98.63% stmts) but 0/8 GSE-traceable — the traceability chain REQ→DES→TST→code is missing its left half.
- **Options considered:** (1) Build a new v0.2 feature [recommended by the agent]; (2) Retrofit GSE artefacts to v0.1 [chosen by the learner]; (3) Other; (4) Discuss.
- **Rationale:** The learner chose traceability over new functionality — establishing a REQ/DES/TST root makes future "done" definitions testable and gives REVIEW/DELIVER a coverage threshold to check against.
- **Consequences:** No new user-facing behaviour this sprint; all work is documentation/artefact production. Future sprints inherit a traceable baseline. Reversible — sprint scope can be re-planned tactically.
- **Traces:** derives_from: [GAP-01, GAP-02, GAP-03]

### DEC-003 — Split the artefact tasks; accept a 1-pt over-budget sprint

- **Sprint:** 1
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Split the REQ/DES/TST work into per-module tasks (4 REQ + 1 DES + 1 TST, plus the GAP-04 config task = 7 tasks) and accept a total of 11 pts against the 10-pt budget cap.
- **Context:** The learner asked to split the coarse 3-task artefact plan into granular tasks. Splitting added task boundaries, pushing the sum from 10 to 11 pts — triggering the Step 4 Hard budget guardrail.
- **Options considered:** (1) Defer TASK-007 (vitest bump) → 10/10 [recommended]; (2) Split the sprint into two; (3) Accept 11/10 [chosen by the learner]; (4) Discuss.
- **Excluded alternative:** *Merge REQ tasks back into one* — a credible way to stay within budget; excluded because it reintroduces the coarse grain the learner explicitly rejected.
- **Rationale:** Granularity was the learner's explicit ask; the extra point is dev-only tooling (not user-facing), so the over-run is low-risk if reviewed. Budget is directional (P10), not a hard wall.
- **Consequences (P8):** *Now* — `budget_pressure` alert set; REVIEW carries a higher load. *3 months* — the extra task boundary may cause minor integration friction on the shared `docs/sprints/sprint-01/` directory. *1 year* — negligible; the cost is one review pass. Defect risk slightly elevated; fully reversible via tactical replan.
- **Traces:** derives_from: [GAP-04]

### DEC-004 — Accept REQ-quality MEDIUM findings RQ-001 and RQ-002

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Accept, without amending the requirement text, two MEDIUM findings from the Step 7.5 `requirements-analyst` audit: RQ-001 (REQ-101 claims the ≥90% target is "checked in CI", but `vite.config.ts` declares no `coverage.thresholds`, so CI reports but does not gate) and RQ-002 (REQ-003 AC2 omits the off-list-category rejection path that `validateExpense` implements).
- **Context:** REQS Step 7.5 mandates that HIGH/MEDIUM findings be resolved before approval — either by amending the REQ, or by an explicit accepted-risk decision.
- **Options considered:** For each: (1) amend the REQ / add CI thresholds [agent recommendation]; (2) accept as-is + DEC [chosen]; (3) Discuss.
- **Excluded alternative:** *Add `test.coverage.thresholds` to `vite.config.ts`* (RQ-001 option 1) — a credible ~1-line fix that would make CI enforce the target; excluded because the learner preferred to keep the sprint scope fixed and record the gap rather than touch the pinned config.
- **Rationale:** The learner chose to hold sprint scope steady and make the gaps explicit rather than correct them mid-retrofit. Both gaps are low-severity operational: RQ-001 affects enforcement, not the requirement's measurability (the 90% target is still manually checkable at DELIVER); RQ-002 affects test coverage of a boundary the code already handles.
- **Consequences (P8):** *Now* — REQ-101's verification path is unrealized (CI will not fail below 90%); REQ-003 leaves one rejection path untested. *3 months* — a future contributor may trust a green CI as proof of the coverage target; add thresholds or a manual DELIVER check to prevent that. *1 year* — negligible if the app stays client-only. Reversible at any time (add thresholds, amend the REQ).
- **Traces:** derives_from: [REQ-101, REQ-003]

### DEC-005 — Persistence mechanism: browser cookie (supersedes v0.1 localStorage)

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Persist expenses in a browser cookie instead of v0.1's `localStorage` (`calcapp.expenses`). This is a behavioural change, not a retrofit.
- **Context:** DESIGN Step 4 architecture decision. v0.1 stores data in `localStorage` (≈5 MB, client-only). The learner chose cookie persistence after a full consequence analysis.
- **Options considered:** (1) localStorage — agent recommendation; (2) IndexedDB; (3) server-side; (4) cookie — learner's choice.
- **Excluded alternative:** *Server-side persistence* — a credible long-term path, excluded because no backend exists and it would add a new component + API + auth (far larger than this sprint).
- **Rationale:** Learner's explicit, informed choice ("use a cookie"), accepting the capacity and security trade-offs after the agent's P15/P8 analysis.
- **Consequences (P8):** *Now* — `src/storage.ts` and `tests/storage.test.ts` rewritten (TASK-008); cookies cap at ≈4 KB, materially limiting stored expenses (~30–50 rows); a client-readable cookie is exposed to any script on the page (XSS) and `HttpOnly` is impossible for a client-only store; cookies ride every HTTP request (moot — no server). *3 months* — silent data loss risk once the 4 KB cap is approached; migration of existing `localStorage` data needed. *1 year* — likely revisited on capacity grounds; **reversibility: medium cost** (rewrite `storage.ts` + tests).
- **Review trigger:** when stored expenses approach the 4 KB cap, or if a backend is introduced.
- **Traces:** derives_from: [REQ-007] | impacts: [TASK-003, TASK-008]

### DEC-006 — Single shared validation module

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Validation lives in one module (`src/expense.ts`); both the form (on submit) and load-time (on read) route through `validateExpense` (+ the id rule) rather than re-deriving the rules.
- **Context:** DESIGN Step 4. v0.1 had two rule sets — `validateExpense` (form) and `isStoredExpense` (storage) — which can drift (the `amount > 0` rule was already duplicated).
- **Options considered:** (1) One shared module, load routes through it [chosen]; (2) validate per call-site; (3) schema library (Zod).
- **Rationale:** A single rule source prevents silent divergence between what is accepted on entry and what is dropped on load. Zod was rejected as over-weight for three scalar rules.
- **Consequences (P8):** *Now* — TASK-008 routes `loadExpenses` through `validateExpense` (small refactor). *3 months* — rule changes apply in one place. *1 year* — no drift. Reversibility: low cost.
- **Review trigger:** if validation grows beyond scalar rules (e.g. cross-field or async).
- **Traces:** derives_from: [REQ-003] | impacts: [TASK-001, TASK-003, TASK-008]

### DEC-007 — Framework-free domain modules (policy-enforced)

- **Sprint:** 1
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** `src/expense.ts`, `src/money.ts`, `src/storage.ts` must not import React (or page/form modules). A policy test enforces the boundary via an explicit allow-list.
- **Context:** DESIGN Step 4 + architect rule on heavy UI frameworks. The domain modules live flat under `src/`, so a `src/domain/**` glob would not apply.
- **Options considered:** (1) Framework-free + allow-list policy test [chosen]; (2) framework-free, no enforcement; (3) allow React in domain.
- **Rationale:** Keeps core logic framework-agnostic and unit-testable without a DOM; the allow-list form is enforceable against the current flat layout.
- **Consequences (P8):** *Now* — adds one policy test. *3 months* — prevents accidental React coupling in domain code. *1 year* — easier framework migration. Reversibility: low cost (delete the policy test).
- **Review trigger:** if the domain modules are moved under `src/domain/` (switch the policy to a glob).
- **Traces:** derives_from: [REQ-003, REQ-004, REQ-007] | impacts: [TASK-002, TASK-003]

### DEC-008 — Accept UXH-001 (migration silent-data-loss risk)

- **Sprint:** 1
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-03
- **Decision:** Accept, without amending REQ-007, the HIGH UX finding **UXH-001**: the localStorage→cookie migration may silently lose expenses exceeding the ≈4 KB cookie cap (the legacy key could be cleared regardless of write success).
- **Context:** PREVIEW Step 2.5 `ux-advocate` pass found a HIGH data-loss path in the migration defined by TASK-008 / REQ-007.
- **Options considered:** (1) Amend REQ-007 — clear the legacy key only after a *confirmed* successful write; if the payload exceeds the cap, keep the legacy data and show a non-blocking notice [recommended]; (2) accept via DEC [chosen].
- **Rationale:** Learner accepted the risk to keep sprint scope fixed. The app is pre-1.0 with single-user dev data, which bounds the blast radius.
- **Consequences (P8):** *Now* — a user whose legacy data exceeds 4 KB may lose it on first load after TASK-008, silently. *3 months* — likely unnoticed in single-user dev use; catastrophic for any real dataset. *1 year* — must be resolved before non-dev usage. **Reversibility: high cost** once data is lost (unrecoverable).
- **Review trigger:** before TASK-008 is delivered to any non-dev dataset. The cheap mitigation (clear the legacy key only after a verified write) stays available and is strongly preferred.
- **Traces:** derives_from: [REQ-007] | impacts: [TASK-008]

### DEC-009 — Sprint 2: tests-only successor sprint; workflow thinned

- **Sprint:** 2
- **Type:** scope-shaping
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** Open sprint 2 as a successor sprint with a single task — TASK-011, "Redo the test strategy" (3 pts). Skip `reqs`, `design` and `preview` in the sprint workflow: there are no new requirements, no structural design change and no UI change. Carry the v0.1 REQS (sprint-01/reqs.md) forward as the source the new strategy derives from.
- **Context:** Sprint 1 closed and is frozen; its test-strategy.md is `status: draft` and was a retrofit mapping, not a designed strategy. The learner asked to redo the test-strategy phase. Sprint Freeze (P12) forbids editing the closed sprint, so the redo happens in a successor sprint.
- **Options considered:** (1) Successor sprint with the test-strategy redo only [chosen]; (2) successor sprint including the stabilization backlog (TASK-009 + TASK-010); (3) a quick-path single fix; (4) Discuss.
- **Excluded alternative:** *Fold TASK-009 (stabilization, 5 pts) and TASK-010 (guardrail, 1 pt) into sprint 2* — the coach's recommended ≤8-pt stabilization shape; excluded because the learner explicitly chose a tests-only sprint, keeping the redo focused.
- **Rationale:** The strategy is the weakest link in the sprint-1 artefact chain (never approved; TST IDs unwired; coverage unenforced). A small, single-task sprint keeps the correction focused and the budget conservative after sprint 1's overshoot.
- **Consequences (P8):** *Now* — sprint 2 produces one artefact; the engineering loop (produce→review→fix) is idle and the 25 deferred findings stay pooled. *3 months* — if TASK-009 is not scheduled by sprint 3, the green suite (98.7%) keeps masking the deferred findings. *1 year* — negligible if the strategy is applied and the findings are cleared. Reversible via tactical replan.
- **Traces:** derives_from: [GAP-06, TASK-011] | impacts: [PLN-002]

### DEC-010 — `money.ts` display contract: non-throwing, bounded cent-rounding

- **Sprint:** 2
- **Type:** architectural
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** Amend the `money.ts` contract (RVW-003/004): `formatAmount` **never throws** — a non-finite amount renders the neutral placeholder `'—'`, and values ≥ 1e21 are expanded to plain decimal chosen by magnitude; `monthTotal` cent-rounds only while the scaled value stays a safe integer (`|total| ≤ MAX_SAFE_INTEGER / 100 ≈ 9.007e13`) and returns the **raw sum** beyond — which is `±Infinity` when the *inputs* overflow; the display layer degrades a non-finite total to `'—'` (RVW-027).
- **Amends:** `design.md` ▸ Interface Contracts (`money.ts`) — frozen with sprint 1; this DEC is the current contract source (RVW-035).
- **Context:** TASK-011's PRODUCE fixed two defects but, doing so, made `formatAmount` throw and `monthTotal` round beyond its exact range — captured in no design artefact because DESIGN was skipped (DEC-009) and flagged by the review (RVW-003 contract drift, RVW-004 untraced change, RVW-005 precision).
- **Options considered:** (1) return a `Result` object [rejected — changes the call signature used in render]; (2) keep throwing + document [rejected — crashes the render, RVW-002]; (3) non-throwing placeholder + bounded rounding [chosen].
- **Excluded alternative:** *Introduce a decimal library for exact money arithmetic* — credible long-term; excluded as a new dependency (needs learner agreement; AGENTS.md pins the stack) for a two-decimal display need.
- **Rationale:** Restores the domain layer's documented "no throwing — return a value/Result" convention and removes the reachable render crash without a new dependency.
- **Consequences (P8):** *Now* — `formatAmount` degrades to `'—'` instead of crashing; `monthTotal` is exact to cents within ~9e13 and returns the raw sum beyond. *3 months* — a future non-display consumer of `monthTotal` must respect the ~9e13 bound. *1 year* — revisit if exact money arithmetic is needed. Reversibility: low cost.
- **Traces:** derives_from: [RVW-002, RVW-003, RVW-004, RVW-005] | impacts: [TASK-011]

### DEC-011 — Coverage target now enforced (supersedes DEC-004)

- **Sprint:** 2
- **Type:** behavioral
- **Tier:** Gate
- **Date:** 2026-12-04
- **Decision:** Add `test.coverage.thresholds.statements: 90` to `vite.config.ts`, closing the **RQ-001** gap that DEC-004 had accepted as-is (RVW-013). This supersedes DEC-004 for **RQ-001 only** — DEC-004 also accepted RQ-002 (REQ-003 AC2 omits the off-list-category rejection), which is now covered by a test (`expense.test.ts` "rejects a category outside the fixed list") though REQ-003's text remains unamended (RVW-049).
- **Context:** DEC-004 accepted RQ-001 (CI reported but did not gate the 90% target) and *excluded* exactly this change to keep sprint 1's scope fixed. Sprint 2's governing NFR REQ-101 AC3 makes enforcement the goal.
- **Options considered:** (1) close the gap now via the threshold [chosen]; (2) keep reporting only [rejected — leaves REQ-101's claim unenforced]; (3) Discuss.
- **Rationale:** A green CI that does not fail below the target is a false signal; the config change is one line and the stack stays pinned.
- **Consequences (P8):** *Now* — CI fails below 90% statements; the target is verifiable. *3 months* — an unrelated drop blocks CI until addressed (intended). *1 year* — guardrail normal. Reversibility: low cost.
- **Traces:** derives_from: [RVW-013, DEC-004, REQ-101] | supersedes: [DEC-004 (RQ-001 only)]
