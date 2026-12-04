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

---
---

# Round 2 — post-fix re-review (2026-12-04)

**Trigger:** a *very detailed* second review after the FIX pass (`3c73065`) that cleared RVW-001…022.
**Scope:** `gse/sprint-02/integration...gse/sprint-02/test/test-strategy` — 5 commits, 16 files, +371/−31.
**Review execution:** isolated · **Perspectives:** code-reviewer, security-auditor, requirements-analyst, architect, test-strategist, ux-advocate.
**DA execution:** `isolated` — **the devil's advocate returned an empty report (no findings text)**; recorded as a review-input gap, not as "no findings".

## Round-2 summary

| | Count |
|---|---|
| Total findings | **32** |
| HIGH | **2** |
| MEDIUM | **15** |
| LOW | **15** |
| Fixed by the strategy revision 2 (`5272c2d`) | 3 (RVW-032, RVW-033, RVW-034) |
| Self-observed (agent, `[AI-INTEGRITY]`) | 2 (RVW-053, RVW-054) |

**Round-1 fix verdict (verified by execution):** **16 fixed · 5 partially fixed (RVW-004, 005, 013, 017, 018) · 1 not fixed (RVW-012).** The claim "all 22 findings fixed" is therefore **OVERSTATED** — five were only partial and one was not addressed (it was resolved by removing its trigger instead).

## Round-2 HIGH

### RVW-023 [HIGH] — The new 1000-row render test is flaky under the CI coverage command
- **perspective:** test-strategist (corroborated by code-reviewer, ux-advocate) · **confidence:** Verified
- **location:** `tests/Home.test.tsx:94-107`
- **finding:** `npm run test:coverage` — the exact CI command — **fails intermittently**: "TST-004c renders a large list migrated from legacy localStorage — Test timed out in 5000ms" (observed durations 5221 / 5533 / 5676 / 6177 / 8659 ms). Rendering 1000 `<li>` through React 19 + jsdom under v8 instrumentation is borderline against the 5 s default; `vi.useFakeTimers()` compounds it. The REQ-101 evidence is therefore not reproducible.
- **suggestion:** reduce the row count (≈200 still far exceeds the ≈27-row cookie cap) or give the test an explicit `{ timeout: 20000 }`; re-run and re-record TCP-001.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-024 [HIGH] — REQ-101 AC2 unmet: unimported `src/` files are absent from the coverage map, yet the campaign claims "every src/ file appears"
- **perspective:** requirements-analyst (corroborated by code-reviewer) · **confidence:** Verified (executed)
- **location:** `vite.config.ts:38-42` · `docs/sprints/sprint-02/test-reports/campaign-001.md:24` · `src/main.tsx`
- **finding:** Vitest 4 collects only files imported by tests; the table lists 7 files and **omits `src/main.tsx`**. `skipFull: false` only un-hides files already instrumented. REQ-101 AC2 ("no `src/` file is absent from the coverage map") is a `must` criterion and is **not satisfied**; the campaign's claim is false.
- **suggestion:** set `coverage.include: ['src/**/*.{ts,tsx}']` (or `all: true`) so every file appears, or amend AC2; correct the campaign claim.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

## Round-2 MEDIUM

### RVW-025 [MEDIUM] — The capacity guard ignores the cookie attributes it appends; the migration clears the legacy key on that same `ok`
- **perspective:** security-auditor · **confidence:** Moderate · **location:** `src/storage.ts:9,82,92,100,116`
- **finding:** `encodedLength` measures only `name=value`, but the write appends `; Path=/; SameSite=Strict; Max-Age=…` (+ `; Secure`) — ~42–50 B more. RFC 6265 counts attributes, so a payload within ~50 B of 4096 can be **silently dropped by the browser**, and `loadExpenses` removes the legacy `localStorage` key as soon as the guard's `ok` is returned (a length check, not a verified write) — the residual DEC-008/UXH-001 data-loss path.
- **suggestion:** reserve attribute headroom (≈4000) or verify the write by reading the cookie back before clearing the legacy key.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-026 [MEDIUM] — TST-004b's "beyond the bound" case does not exercise the fallback (passes for the wrong reason)
- **perspective:** architect, code-reviewer, test-strategist · **confidence:** Verified (executed)
- **location:** `tests/money.test.ts:82-96` · `src/money.ts:26-31`
- **finding:** `90071992547409.91 × 100 = 9007199254740991 = Number.MAX_SAFE_INTEGER` → the code takes the **rounding** branch; the literal and the rounded value are the same double, so the assertion passes whether or not the fix is present. A regression to the pre-fix unconditional rounding would still pass.
- **suggestion:** assert a value where rounding changes the result (`123456789012345.678` → guarded `…345.67` vs unconditional `…345.69`).
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-027 [MEDIUM] — `money.ts`'s comment and DEC-010 say "raw finite sum … never a non-finite value", but the overflow case returns `Infinity`
- **perspective:** architect, code-reviewer, devil's advocate (my pass) · **confidence:** Verified (executed) · **location:** `src/money.ts:16-22` · `.gse/decisions.md` (DEC-010)
- **finding:** `monthTotal([1e308,1e308])` returns `Infinity`, and the test asserts it — the comment/DEC claim is false. The UI is safe only because `formatAmount` catches it; `monthTotal`'s own contract now permits `±Infinity`.
- **suggestion:** reword the comment and DEC-010 to state the true contract, or clamp.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-028 [MEDIUM] — `formatAmount(1e23)` renders the double's exact value, not the number the user entered
- **perspective:** ux-advocate · **confidence:** Verified (executed) · **location:** `src/money.ts:17-18`
- **finding:** `formatAmount(1e23)` → `'99999999999999991611392.00 €'` (the double's exact binary value). The BigInt branch assumes exact integers; for `|n| ≥ 1e23` the double is not the decimal shown. Tests stop at `1e21` (both exact), so this is unexercised.
- **suggestion:** cap the accepted amount in `validateExpense`, or format from the exact value; add a ≥1e23 assertion.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-029 [MEDIUM] — The displayed month total can disagree with the sum of the displayed rows
- **perspective:** ux-advocate (corroborated by my pass) · **confidence:** Verified (executed) · **location:** `src/money.ts:15,30-31` · `src/pages/Home.tsx:38,45`
- **finding:** Rows round individually (`toFixed(2)`) while the total rounds the sum. One `0.015` row shows `0.01 €` but total `0.02 €`; `0.004 + 0.004` shows `0.00 € + 0.00 €` but total `0.01 €`. Reachable via the legacy-migration path (sub-cent stored data).
- **suggestion:** round consistently (sum the rounded rows, or format the total from the rows); assert `total === sum(displayed rows)`.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-030 [MEDIUM] — A non-finite total renders as an unexplained `'—'`
- **perspective:** ux-advocate · **confidence:** Verified · **location:** `src/money.ts:6,13` · `src/pages/Home.tsx:38`
- **finding:** In the overflow case the dashboard's most prominent value becomes `Total: —` — no currency, no `aria-label`, no recovery hint, inconsistent with every other amount. Reachable by the same path the round-1 HIGH (RVW-002) was rated for.
- **suggestion:** render a legible state (e.g. `aria-label="Total unavailable"` + dash, or a short notice); assert the announced text.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-031 [MEDIUM] — `meta.test.ts` is tautological and cwd-dependent
- **perspective:** security-auditor, code-reviewer, test-strategist · **confidence:** Verified · **location:** `tests/meta.test.ts:6-15`
- **finding:** It regex-matches `vite.config.ts` text (`/statements:\s*90/`, which also matches `900`) and greps `ci.yml` — it verifies *wiring*, not enforcement, and would pass on a commented-out value. Paths resolve from `process.cwd()` (the fragility RVW-009 removed elsewhere).
- **suggestion:** keep as a labelled wiring smoke-test, tighten the regex, resolve paths from the config's location; rely on the real coverage run for the behavioural guarantee.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-032 [MEDIUM] — REQ-102's verifying test was a fiction (traced to TST-008, which tests REQ-101)
- **perspective:** test-strategist, requirements-analyst · **confidence:** Verified · **location:** `docs/sprints/sprint-02/reqs.md:88` · `test-strategy.md` matrix
- **finding:** REQ-102 (`must`, "test-strategy fidelity") was mapped to TST-008, which asserts the coverage gate — it verifies REQ-101, not REQ-102. Nothing automated checked the strategy's approval or that its declared TSTs resolve.
- **suggestion:** add a real TST. **→ Fixed by strategy revision 2:** `TST-012` (`tests/strategy.test.ts`) parses the strategy and asserts every declared TST is referenced.
- **status:** fixed (`5272c2d`)

### RVW-033 [MEDIUM] — TST-008 had no section/level/edge cases; the level taxonomy was incomplete
- **perspective:** requirements-analyst, architect, test-strategist · **confidence:** Verified · **location:** `test-strategy.md:44-51,261-262`
- **finding:** The level table defined 4 levels; TST-008 used a fifth ("meta") with no section; `contracts.test.ts` was omitted from the Unit row.
- **suggestion:** add the Meta level, a `### TST-008` section, and list `contracts.test.ts`. **→ Fixed by strategy revision 2.**
- **status:** fixed (`5272c2d`)

### RVW-034 [MEDIUM] — The pyramid claim (60/25/10/5) is not reflected by the suite, and "unchanged" was asserted without measurement
- **perspective:** architect, test-strategist · **confidence:** Verified · **location:** `test-strategy.md:56`
- **finding:** Measured ≈45/40/7/5/3 — integration ~16 pts over target. The document said the distribution was "unchanged", presenting the target as fact.
- **suggestion:** report target + measured, note the skew. **→ Fixed by strategy revision 2.**
- **status:** fixed (`5272c2d`)

### RVW-035 [MEDIUM] — REQ-004 acceptance criteria were never amended; `design.md` remains stale (RVW-004 only half-closed)
- **perspective:** requirements-analyst, architect, code-reviewer · **confidence:** High · **location:** `docs/sprints/sprint-01/reqs.md` (REQ-004 AC2) · `design.md:85-87` · DEC-010
- **finding:** DEC-010 records the decision, but REQ-004 still says "plain `toFixed`" and `design.md` still documents `formatAmount(n) -> string` with no error path — while the code now returns `'—'`, expands ≥1e21, and bounds `monthTotal`. The REQ→design→code link is stale at the requirement and design levels.
- **suggestion:** amend REQ-004's ACs (or add a sprint-2 REQ) and add an explicit "amends: design.md ▸ Interface Contracts" line to DEC-010 (design.md is frozen).
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-036 [MEDIUM] — Stale evidence: TASK-011's recorded `test_evidence` and the produce report contradict the campaign
- **perspective:** requirements-analyst, architect, ux-advocate · **confidence:** Verified · **location:** `.gse/backlog.yaml` (`test_evidence`) · `docs/sprints/sprint-02/produce-TASK-011.md:18` · `campaign-001.md`
- **finding:** The backlog and produce report say "69/69, 98.33%"; the campaign says 75/75, 98.36%. The produce report's Inform-tier decisions #2 ("formatAmount throws") and #5 ("1000-item unreachable") were both reversed. The campaign also folds the PRODUCE and FIX runs into one TCP.
- **suggestion:** reconcile to the final figures; supersede decisions #2/#5; record the fix run as its own TCP.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-037 [MEDIUM] — State-integrity defect: `.gse/backlog.yaml` TASK-011's `git:` block has duplicate keys
- **perspective:** requirements-analyst · **confidence:** Verified (PyYAML) · **location:** `.gse/backlog.yaml` (TASK-011 `git:`)
- **finding:** `worktree`, `worktree_status`, `last_commit`, `uncommitted_changes` each appear **twice** (populated, then `null`). Last-wins parsers silently discard the real branch/worktree state — a P15 state-integrity violation introduced during PRODUCE.
- **suggestion:** remove the duplicated keys; keep the populated block.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-038 [MEDIUM] — Large-list support: no virtualisation; the test is ~50× below the reachable bound; the migration render is unbounded
- **perspective:** ux-advocate, security-auditor · **confidence:** High · **location:** `src/pages/Home.tsx:42-51` · `src/storage.ts:112-118` · `tests/Home.test.tsx:94-107`
- **finding:** The reachable bound is ~tens of thousands of rows (`localStorage` ≈5 MB), not 1000; `Home` renders every row with no windowing, and the over-cap write fails so the legacy key is retained and the full list re-parsed/re-rendered on every load. The test asserts a count, not time.
- **suggestion:** cap/paginate or virtualise; add a bound test or state the accepted limit.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-039 [MEDIUM] — Every row's Delete button has the identical accessible name "Delete"
- **perspective:** ux-advocate · **confidence:** High · **location:** `src/pages/Home.tsx:46-48`
- **finding:** With a long list, a screen-reader user hears "Delete, Delete, Delete…" with no way to tell which expense each belongs to; the risk of deleting the wrong row is high.
- **suggestion:** `aria-label={\`Delete ${formatAmount(amount)} ${category} ${date}\`}`; assert two rows' buttons have distinct names.
- **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

## Round-2 LOW

### RVW-040 [LOW] — Delete on an over-cap migrated list silently does not persist
- **perspective:** security-auditor · **location:** `src/pages/Home.tsx:18-28` · **finding:** `handleDelete` ignores the `SaveResult` and always `setExpenses(remaining)`; the row vanishes from the UI but stays in `localStorage` and reappears on reload. The inline comment claiming the save "cannot be capacity-blocked here" is false for the migration path. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-041 [LOW] — RVW-012's error boundary was never added; the ledger overstates it
- **perspective:** security-auditor, ux-advocate, code-reviewer · **location:** `src/App.tsx:19-27` · **finding:** No `errorElement`/boundary exists; the fix removed the known trigger (RVW-002) but added no defence-in-depth, and marked RVW-012 "fixed". Any future render throw still blanks the route. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-042 [LOW] — Worktree detection is still path-segment-based, symlink-blind, and hardcodes `.worktrees`
- **perspective:** code-reviewer, architect, devil's advocate (my pass) · **location:** `vite.config.ts:14-19` · **finding:** `configDir.split(sep).includes('.worktrees')` misdetects a repo checked out under a `.worktrees` path; `fileURLToPath` doesn't resolve symlinks; `.worktrees` is hardcoded vs the configurable `git.worktree_dir`. A `.git`-is-a-file check would be exact. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-043 [LOW] — The coverage `reporter` override silently drops the default html/json/clover reporters
- **perspective:** code-reviewer, test-strategist · **location:** `vite.config.ts:40-42` · **finding:** `reporter: [['text', {skipFull:false}]]` replaces the default set; no machine-readable coverage artifact is produced anymore. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-044 [LOW] — TST-005 / TST-006 remain comment-only (RVW-017 not fully closed)
- **perspective:** requirements-analyst, test-strategist · **location:** `tests/Home.test.tsx:1,16` · **finding:** The `describe` is the slash-token `TST-004c/005/006`, which no literal `TST-005`/`TST-006` grep matches; the cases are not individually tagged. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-045 [LOW] — Declared edge cases with no assertion
- **perspective:** test-strategist · **location:** `tests/storage.test.ts:110-116` · **finding:** "cookie-unsafe characters survive" (the fixture has none), "large amounts inflate the payload" (no 1e9-scale seed), the invalid-id guard (`storage.ts:32`) and id-less delete (`Home.tsx:21`) are declared or uncovered but unasserted. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-046 [LOW] — The large-list test asserts only a count, not the branch it claims
- **perspective:** ux-advocate, code-reviewer · **location:** `tests/Home.test.tsx:94-107` · **finding:** It never asserts the cookie write was refused or the legacy key retained (the condition that makes the path repeat on every load). · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-047 [LOW] — The byte-cap test re-derives the implementation formula and hardcodes the key
- **perspective:** architect, code-reviewer · **location:** `tests/storage.test.ts:151-168` · **finding:** It recomputes `encodedLength`'s exact formula and hardcodes `calcapp.expenses` instead of importing `STORAGE_KEY`; it cannot catch a guard/cookie-size divergence (and shares RVW-025's attribute blind spot). · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-048 [LOW] — The decision journal is out of chronological order
- **perspective:** architect · **location:** `.gse/decisions.md` · **finding:** DEC-009 (the earliest sprint-2 decision) appears after DEC-010/DEC-011. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-049 [LOW] — DEC-011's supersede of DEC-004 is over-broad
- **perspective:** architect · **location:** `.gse/decisions.md` (DEC-011) · **finding:** DEC-004 accepted two gaps (RQ-001, RQ-002); DEC-011 closes only RQ-001 but marks `supersedes: [DEC-004]` wholesale. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-050 [LOW] — The Integration and Acceptance level definitions overlap
- **perspective:** architect · **location:** `test-strategy.md:49-50` · **finding:** `Home.test.tsx` and `capacity.test.tsx` mount the real routes and assert user-visible outcomes (Acceptance's definition) yet are classified Integration; a reader cannot decide a level from the definitions alone. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-051 [LOW] — The quality-matrix carry-forward note says "rows are unchanged" but the Maintainability row changed
- **perspective:** requirements-analyst · **location:** `docs/sprints/sprint-02/reqs.md` · **finding:** The note overstates fidelity (Maintainability now reads "REQ-101, REQ-102 … now enforced"). · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

### RVW-052 [LOW] — The capacity banner / save alert accessibility gaps remain and are implicitly claimed as covered
- **perspective:** ux-advocate · **location:** `src/pages/Home.tsx:34` · `src/pages/AddExpense.tsx:33-37` · `src/ExpenseForm.tsx:47` · **finding:** No regression, but the initial-mount `role="status"` announcement, alert focus movement, and field↔message `aria-describedby` association are untested while `reqs.md` lists Usability/Accessibility as covered. · **status:** fixed · **fixed_by_commit:** round-2 fix series (d6576f2…cf5eb1d)

## Round-2 fix — self-observed findings

These two were raised by the agent against its **own** round-2 fix pass (P16 — AI integrity). Both are `[AI-INTEGRITY]`.

### RVW-053 [LOW] — Two test-file edits replaced an adjacent test body (caught and repaired)
- **perspective:** devil-advocate (self-observed) · **tags:** [AI-INTEGRITY] · **confidence:** Verified
- **location:** `tests/Home.test.tsx` (RVW-030 edit), `tests/ExpenseForm.test.tsx` (RVW-052 edit)
- **finding:** In both cases an `edit` used only the opening line of an existing `it(...)` as the match anchor, so the replacement absorbed the neighbouring test's assertions. The full test run failed immediately and both were repaired before commit; the final suite (104 tests) contains every original case — verified. No assertion was lost in the shipped state.
- **suggestion:** anchor `edit` operations on the full block being replaced, or re-read the region after an edit that touches test structure; keep relying on the test run as the backstop.
- **status:** fixed (repaired in the same pass; no residual loss)

### RVW-054 [LOW] — The RVW-052 commit message overstates the test count
- **perspective:** devil-advocate (self-observed) · **tags:** [AI-INTEGRITY] · **confidence:** Verified
- **location:** commit `4685226` (`gse(sprint-02/fix): fix RVW-052 …`)
- **finding:** The message says "105/105 green"; the actual suite count at that commit is **104**. This is the same class of overstated-claim defect as round-1's RVW-001 / round-2's evidence drift, now in a commit message rather than an artefact.
- **suggestion:** read the count from the run output before writing it into a message; leave history intact (AGENTS.md rule 6 forbids rewriting it) and correct the record here instead.
- **status:** open (recorded; the commit message is not amended)

## Round-2 next step

All **32** round-2 findings are resolved: 29 fixed in the round-2 fix pass, 3 (RVW-032/033/034) by the strategy revision, and RVW-037 in the review commit. RVW-053 is fixed; RVW-054 is a recorded LOW (non-blocking). TASK-011 → **`done`**.
Recommended FIX order: **RVW-023, RVW-024** (HIGH — the evidence must be reproducible and REQ-101 AC2 met), then **RVW-025…RVW-039**, then the LOWs. Re-run the canonical test run and re-record TCP-001 (with command, timestamp, environment) after RVW-023.

