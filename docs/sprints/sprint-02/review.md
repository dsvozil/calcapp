---
gse:
  id: RVW-S02
  type: review
  sprint: 2
  branch: gse/sprint-02/integration
  status: done
  created: "2026-12-04"
  updated: "2026-12-04"
  traces:
    derives_from: [TASK-011]
    implements: [REQ-101, REQ-102]
---

# Review — Sprint 2

**Scope:** TASK-011 — "Redo the test strategy" (branch `gse/sprint-02/test/test-strategy`, diff vs `gse/sprint-02/integration`, 11 files, +203/−5).
**Review execution:** isolated (6 parallel sub-agents) · **DA execution:** isolated (separate fresh context).
**Perspectives:** code-reviewer, security-auditor, requirements-analyst, architect, test-strategist, ux-advocate, devil-advocate.

## Summary

| | Count |
|---|---|
| Total findings | **22** |
| HIGH | **2** |
| MEDIUM | **9** |
| LOW | **11** |
| `[AI-INTEGRITY]` (devil's advocate) | 9 |
| `[REGRESSION]` | 0 — 69/69 green, test diff purely additive |

The two headline assertions of TASK-011 are both inaccurate: the **"declared / referenced TST gap is closed"** (RVW-001) and **"a ~1000-item list is unreachable through the UI"** (RVW-011). The new `formatAmount` `RangeError` also opens a **reachable render-crash path** (RVW-002).

---

## HIGH

### RVW-001 [HIGH] — Declared TSTs are unreferenced; the capacity test is mislabelled — REQ-102 AC1 unmet
- **severity:** HIGH · **perspective:** requirements-analyst (corroborated by code-reviewer, test-strategist, devil-advocate) · **task:** TASK-011
- **location:** `docs/sprints/sprint-02/test-strategy.md:126,183,261` · `tests/capacity.test.tsx:1`
- **finding:** REQ-102 AC1 requires *every declared TST referenced by a test*. `TST-011`, `TST-007b` and `TST-008` have **zero** references in `tests/`; `capacity.test.tsx` tags its cases `TST-007`, colliding with `storage.test.ts`'s `TST-007`, so `TST-007b` has no home. The campaign report's claim "TST IDs wired into every declared test file" and the strategy's Change #3 are therefore **overstated**.
- **suggestion:** Relabel the capacity cases `TST-007b`; add a `TST-011` contract test; give `TST-008` a real reference or remove it from the matrix. Re-run the deterministic TST check to confirm 0 unreferenced IDs.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-002 [HIGH] — `formatAmount`'s `RangeError` is reachable through the UI: `monthTotal` overflow crashes the dashboard
- **severity:** HIGH · **perspective:** devil-advocate (Verified, executed — corroborated by security-auditor, ux-advocate; partial code-reviewer) · **task:** TASK-011
- **location:** `src/money.ts:4-6,23` → `src/pages/Home.tsx:38`
- **finding:** `validateExpense` accepts any *finite* positive amount, so `1e308` is storable. Two such rows in one month make `monthTotal` return `Infinity`; `Home` calls `formatAmount(total)` during render, which now **throws**. There is no error boundary (`src/App.tsx`), so the whole route blanks — and since the value is persisted, it blanks again on reload. Before this task it rendered `"Infinity €"` (cosmetic). The premise "unreachable, `validateExpense` rejects non-finite upstream" is **false** (it is per-value, not per-sum).
- **suggestion:** Guard the scaling at its source (`const cents = total*100; return Number.isFinite(cents) ? Math.round(cents)/100 : total`), and/or bound `amount` in `validateExpense`, and/or add a route `errorElement`. Add a regression test for an overflow sum.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

---

## MEDIUM

### RVW-003 [MEDIUM] — `formatAmount` throwing breaks the domain layer's documented no-throw contract
- **perspective:** architect, code-reviewer · **location:** `src/money.ts:4-6`; `design.md:85-87`
- **finding:** design.md documents `formatAmount(n) -> string` with no error path, and adopts the convention *"Domain interfaces return a Result object rather than throwing"* — honoured by `validateExpense` and `saveExpenses`. The new `throw` makes `formatAmount` the single partial function in the domain layer and contradicts the documented contract.
- **suggestion:** Return a safe string/`Result`, or document the new throwing post-condition and record a DEC amending the convention.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-004 [MEDIUM] — `money.ts` contract changes are captured in no design artefact and exceed REQ-004
- **perspective:** architect, requirements-analyst · **location:** `src/money.ts:4-23`
- **finding:** The `throw`, the BigInt expansion and `monthTotal`'s cent rounding are behaviour changes with no design artefact (DESIGN was skipped in sprint 2, DEC-009) and no acceptance criterion (REQ-004 AC2 says "plain `toFixed`"). The REQ-004 → design → code link is stale; `monthTotal` rounding is also lossy for any non-display consumer.
- **suggestion:** Record a DEC documenting the contract change + rationale (P8), and add acceptance criteria (REQ-004 or a new REQ) or amend the design.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-005 [MEDIUM] — `monthTotal` cent-rounding is inexact above ≈9e13; the declared large-sum edge case is untested
- **perspective:** test-strategist, code-reviewer, devil-advocate (Verified, executed) · **location:** `src/money.ts:23`; `test-strategy.md:122`
- **finding:** `Math.round(total*100)/100` is exact only while `|total| ≤ ~9.007e13`; the strategy declares "sum without precision loss up to `Number.MAX_SAFE_INTEGER`" (~9e15). Reproduced: `monthTotal([90071992547409.91])` returns `90071992547409.9` (a cent lost). No test covers it.
- **suggestion:** Test the large-sum path; narrow the declared bound to ≤9e13 or use decimal-safe accumulation.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-006 [MEDIUM] — Quality coverage matrix (REQS Step 7) is absent from sprint-02 `reqs.md`
- **perspective:** requirements-analyst · **location:** `docs/sprints/sprint-02/reqs.md`
- **finding:** The carry-forward REQS omits the ISO-25010 quality checklist present in sprint-01, so NFR completeness is unverified.
- **suggestion:** Carry the matrix forward or record why Step 7 is not applicable.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-007 [MEDIUM] — The strategy's "every REQ has an acceptance test" contradicts its own matrix
- **perspective:** requirements-analyst · **location:** `test-strategy.md:37` vs `:252-261`
- **finding:** Only REQ-001/REQ-002 have acceptance tests; the rest are unit/integration. The rationale overstates the coverage.
- **suggestion:** Reword to the true position, or add the missing acceptance tests if that is the intent.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-008 [MEDIUM] — REQ-102 is not traced by the artefacts that implement it
- **perspective:** requirements-analyst · **location:** `test-strategy.md:9-12`; `.gse/backlog.yaml` (TASK-011 traces)
- **finding:** REQ-102 is the sprint-2 requirement this work implements, yet `test-strategy.md` frontmatter and TASK-011's backlog entry list `implements: [REQ-101]` only, and the strategy's matrix has no REQ-102 row. REQ-102 appears orphaned.
- **suggestion:** Add REQ-102 to the strategy's `traces.implements` + matrix, and to TASK-011's `traces.implements`.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-009 [MEDIUM] — Worktree detection via `process.cwd()` is fragile and can defeat the new coverage gate
- **perspective:** code-reviewer, architect · **location:** `vite.config.ts:15-20`
- **finding:** `process.cwd().split(sep).includes('.worktrees')` mis-detects under `--root`, IDE runners, `npm --prefix`, or subdirectory launches (0% coverage → the new 90% gate fails), and hardcodes `.worktrees` instead of `config.yaml → git.worktree_dir`.
- **suggestion:** Derive the path from the config's own location (`import.meta.dirname` / `import.meta.url`) rather than cwd.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-010 [MEDIUM] — Complaisance: the new "edge case" tests are largely duplicate/tautological
- **perspective:** devil-advocate (corroborated by code-reviewer) · **location:** `tests/storage.test.ts:150` (vs :119); `tests/money.test.ts:75`; `tests/expense.test.ts:64`
- **finding:** The ~1000-item storage test duplicates the existing 200-row over-capacity test (same shape, same assertions, no new branch); the `monthTotal` 1000-item test re-runs the drift test with more iterations; the large/small "accepted" cases re-run the covered success path. The learner's edge-case request was met with tests that pass but probe little new.
- **suggestion:** Replace the duplicates with cases that stress new behaviour (byte-exact near-cap list; a large-magnitude sum that breaks cent rounding; UUID ids).
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-011 [MEDIUM] — "A ~1000-item list is unreachable through the UI" is false (localStorage migration path)
- **perspective:** devil-advocate · **location:** `src/storage.ts:112-118`; `test-strategy.md:173`
- **finding:** The strategy claims 1000 rows are only exercised at function level. But `loadExpenses` returns the migrated list **unconditionally** on the legacy path — even when the cookie write is refused — and `localStorage` holds ~5 MB. A pre-cookie user with 1000 rows gets 1000 rows rendered by `Home`, which has no large-list render test. This is the DEC-008/UXH-001 risk area.
- **suggestion:** Add a `Home` render test seeded via legacy `localStorage`, or correct the claim.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

---

## LOW

### RVW-012 [LOW] — No error boundary / recovery path for a render-time throw
- **perspective:** security-auditor, ux-advocate · **location:** `src/App.tsx:19-27`
- **finding:** No `errorElement`/boundary; any render throw yields a blank page with no message, and the developer-facing `RangeError` text could surface. Reachable via RVW-002.
- **suggestion:** Add a minimal error boundary with a plain-language message + recovery action.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-013 [LOW] — The coverage threshold reverses DEC-004's excluded alternative without a superseding DEC
- **perspective:** architect · **location:** `vite.config.ts`; `.gse/decisions.md` DEC-004
- **finding:** DEC-004's *Excluded alternative* was precisely "add `coverage.thresholds` to `vite.config.ts`"; TASK-011 adds it. Coherent with REQ-101 AC3, but the ledger still reads as if the risk is open, and AGENTS.md flags the config as pinned.
- **suggestion:** Record a DEC closing/superseding DEC-004.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-014 [LOW] — `it.each([Infinity, -Infinity, NaN])('%j')` collapses all three to the name `"null"`
- **perspective:** code-reviewer · **location:** `tests/expense.test.ts:73`
- **finding:** `JSON.stringify(Infinity) === 'null'`, so the three cases share one title and a failure is not identifiable.
- **suggestion:** Use `%s` or labelled tuples.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-015 [LOW] — The `≥1e21` branch infers magnitude from the formatted string, not the value
- **perspective:** code-reviewer · **location:** `src/money.ts:8-11`
- **finding:** `if (!/[eE]/.test(fixed))` detects the overflow case by re-parsing `toFixed`'s output — implicit and brittle to `toFixed` formatting changes.
- **suggestion:** Branch on `Math.abs(amount) >= 1e21`.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-016 [LOW] — `formatAmount`'s negative-large branch is untested and undeclared
- **perspective:** test-strategist, devil-advocate · **location:** `src/money.ts:13`; `test-strategy.md:103-111`
- **finding:** `money.ts` branch coverage is 83.33% with line 13 (`amount < 0 ? '-' : ''`) uncovered; no negative-large (or `-0`) case is declared or asserted.
- **suggestion:** Add `formatAmount(-1e21)` and `-0`; list negative amounts in the strategy.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-017 [LOW] — TST ids wired only as file-header comments for the four component suites
- **perspective:** test-strategist · **location:** `tests/{App,ExpenseForm,AddExpense,Home}.test.tsx:1`
- **finding:** The TST id resolves to a file, not a case — weaker than the per-case mapping in the domain suites. Satisfies a naive count while leaving "which case verifies which TST" unresolvable.
- **suggestion:** Put the id in the `describe`/`it` names.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-018 [LOW] — Campaign report figures are inaccurate; per-file coverage table missing (REQ-101 AC2)
- **perspective:** test-strategist, requirements-analyst, devil-advocate · **location:** `test-reports/campaign-001.md:22`
- **finding:** "was 47 before this task" vs sprint-1's recorded **50**; "10 files" vs **8**. The per-file coverage table is omitted, so REQ-101 AC2 ("no `src/` file absent from the table") is asserted, not verifiable (the Vitest text reporter hides 100%-covered files).
- **suggestion:** Recount the baseline; attach the per-file table or state that all files appear.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-019 [LOW] — REQ-102 AC2 "the 8 REQs" is ambiguous
- **perspective:** requirements-analyst · **location:** `docs/sprints/sprint-02/reqs.md:68`
- **finding:** The document defines 9 must-REQs; the strategy matrix covers 8 (omitting REQ-102). The set is ambiguous.
- **suggestion:** State the set explicitly.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-020 [LOW] — NFRs REQ-101/REQ-102 omit rationale and actor
- **perspective:** requirements-analyst · **location:** `docs/sprints/sprint-02/reqs.md:44-70`
- **finding:** Neither NFR states the "why"; REQ-101 does not justify the 90% floor.
- **suggestion:** Add one-line rationales.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-021 [LOW] — The "≈30–50 rows" cookie-cap figure is overstated (≈20–27 with UUID ids)
- **perspective:** devil-advocate (Verified, computed) · **location:** `test-strategy.md:59,153`
- **finding:** Inherited from DEC-005, not re-derived. With a 36-char `crypto.randomUUID` id, the 4096-byte cap is hit at ≈27 rows. "≈30–50" overstates by ~2×; the conclusion (1000 unreachable by cookie) still holds.
- **suggestion:** State the measured figure (≈20–27) or qualify it.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

### RVW-022 [LOW] — The strategy renders `'999_999_999.99 €'` with a separator `formatAmount` never emits
- **perspective:** devil-advocate · **location:** `test-strategy.md:109`
- **finding:** `_` is a source-literal convention; the test correctly asserts `'999999999.99 €'`. Copy-paste artefact that would mislead a reader.
- **suggestion:** Write `'999999999.99 €'`.
- **status:** fixed · **fixed_by_commit:** 3c73065 (fix pass)

---

## Devil's advocate — verdict on the agent's claims

| # | Claim | Verdict |
|---|---|---|
| 1 | "TST IDs wired into every declared test file / gap closed" | **OVERSTATED** (RVW-001) |
| 2 | "`formatAmount(1e21)` fixed" | **TRUE** |
| 3 | "`monthTotal` rounds to cents, fixes drift" | **TRUE with a caveat** — inexact >≈9e13 (RVW-005) |
| 4 | "Coverage ≥90% enforced in CI" | **TRUE** (statements only) |
| 5 | "69/69 pass; 98.33% coverage" | **TRUE** |
| 6 | "~1000-item list unreachable through the UI; cap ≈30–50 rows" | **FALSE / OVERSTATED** (RVW-011, RVW-021) |

## Next step

HIGH + MEDIUM findings exist → TASK-011 moves to `status: fixing`. Run `/gse:fix` (recommend `--severity HIGH` first: RVW-001, RVW-002) before DELIVER.
