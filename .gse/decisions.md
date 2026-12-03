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
