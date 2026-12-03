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
