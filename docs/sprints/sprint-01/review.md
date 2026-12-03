---
gse:
  type: review
  sprint: 1
  branch: gse/sprint-01/integration
  status: done
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-006, TASK-007, TASK-008, PLN-001]
    implements: []
    decided_by: [DEC-005, DEC-006, DEC-007, DEC-008]
---

# Review — Sprint 1

**Review execution:** isolated (6 parallel sub-agents)
**DA execution:** isolated (devil-advocate, P16)
**Diff reviewed:** `main...gse/sprint-01/integration` (9 files, +484/−211)
**Evidence:** `npx vitest run` → 48/48 green · coverage src/ 98.7% stmts (pages lower) · `npm run lint` clean · `npm run build` OK
**Regression scan:** clean — no previously-passing test fails; nothing deleted or weakened.

**Summary:** 31 findings — **6 HIGH · 13 MEDIUM · 12 LOW** (deduped across perspectives). No scope creep; quality checklist present. Two HIGH findings (RVW-001, RVW-002) are **execution-confirmed bugs**.

---

## HIGH

### RVW-001 [HIGH] — Non-string `date` in stored JSON crashes `loadExpenses()` {#rvw-001}
- **perspective:** code-reviewer, devil-advocate
- **location:** `src/storage.ts:35-39` → `src/expense.ts:40`
- **finding:** `parseStoredExpense` type-guards `amount` but hands `raw.date as string` to `validateExpense`, which calls `input.date.trim()`. A stored row `{amount:5, category:'Food'}` (or `date:12345`) throws `TypeError`; `parseList` guards only `JSON.parse`, so it escapes `loadExpenses()` → `Home`/`AddExpense` **crash on render**. Falsifies REQ-007 AC3 and the test that claims to cover it.
- **suggestion:** guard `typeof raw.date !== 'string' → null` before calling `validateExpense`; add a date-less row test.
- **task:** TASK-008 · **status:** fixed · **fixed_by_commit:** da29eac

### RVW-002 [HIGH] — Unguarded `decodeURIComponent` throws on a malformed cookie {#rvw-002}
- **perspective:** code-reviewer, security-auditor, architect
- **location:** `src/storage.ts:60`
- **finding:** `readCookie` calls `decodeURIComponent(match[1])` with no `try/catch`; a value containing `%` or `%E0%A4%A` throws `URIError` out of `loadExpenses()`. Violates REQ-007 AC2 ("corrupt value → []") and the design's "never throws".
- **suggestion:** `try { return decodeURIComponent(raw) } catch { return null }`.
- **task:** TASK-008 · **status:** fixed · **fixed_by_commit:** da29eac

### RVW-003 [HIGH] — Cookie write omits `Max-Age`; design/DEC assert a control the code omits {#rvw-003}
- **perspective:** architect (HIGH), code-reviewer, security-auditor, requirements-analyst, devil-advocate
- **location:** `src/storage.ts:82` vs `design.md:95`, `DEC-005`
- **finding:** the contract and DEC-005/SEC-002 name a "short `Max-Age`" mitigation; the code writes none → a session cookie discarded on browser close, weakening REQ-007's durability claim and dropping a documented mitigation.
- **suggestion:** add a bounded `; Max-Age=<n>` **or** amend the design/DEC-005 to state session-scope explicitly.
- **task:** TASK-008 · **status:** fixed · **fixed_by_commit:** da29eac

### RVW-004 [HIGH] — Test evidence ran on vitest 4.0.18, not the bumped 4.1.12; "0 advisories" not demonstrable {#rvw-004}
- **perspective:** test-strategist, devil-advocate
- **location:** `package.json:41` / `package-lock.json` (4.1.12) vs `node_modules/vitest` (**4.0.18**, carries a CRITICAL advisory ≥4.0.0 <4.1.0)
- **finding:** TASK-007's commit claims "0 advisories" from a `npm audit` run against an inconsistent tree (the worktrees symlink the stale `node_modules`). A fresh `npm ci` installs 4.1.12, but the reviewed tree runs the vulnerable version.
- **suggestion:** `npm ci` to reconcile, re-run `npm audit`, correct the TASK-007 claim.
- **task:** TASK-007 · **status:** fixed · **fixed_by_commit:** fix pass — "fix: vitest 4.1.12 bump + repair REQ quality matrix"
- **verification (fix pass):** the location premise was inverted — `package.json` **and** `package-lock.json` both pinned `vitest` **4.0.18** (the 4.1.12 bump had never landed; only `node_modules` matched). Fix: pin `vitest` and `@vitest/coverage-v8` to `^4.1.12`, `npm install` → tree consistent at **4.1.12**; `npm audit` reports **no vitest advisory** (was 3 CRITICAL); `test:run` 50/50, `lint` clean, `build` OK.

### RVW-005 [HIGH] — Capacity-warning UI (REQ-007 AC4) has no test {#rvw-005}
- **perspective:** test-strategist, requirements-analyst
- **location:** `src/pages/AddExpense.tsx:19-23` (uncovered), `tests/AddExpense.test.tsx`
- **finding:** the core TASK-008 behaviour — on over-capacity save, stay on `/add` and show `role="alert"` instead of navigating — is never exercised. `isNearCapacity` and the banner have zero tests.
- **suggestion:** integration test seeding ~4 KB, submit, assert `getByRole('alert')` and still on `/add`; unit-test `isNearCapacity` at the 90% boundary.
- **task:** TASK-008 · **status:** fixed · **fixed_by_commit:** da29eac

### RVW-006 [HIGH] — REQ traceability matrix empty; `tested_by` never populated {#rvw-006}
- **perspective:** requirements-analyst
- **location:** `reqs.md:134-145` (matrix), `tested_by (—)` at every REQ
- **finding:** TESTS is marked complete and OQ-002 resolved ("manual update at REVIEW"), yet both matrix columns are blank. The data exists in `test-strategy.md:83-92`. DELIVER blocks on REQ→TST for `must` REQs.
- **suggestion:** populate the matrix + each `tested_by` from the strategy now.
- **task:** TASK-006 · **status:** fixed · **fixed_by_commit:** fa7c4e8

---

## MEDIUM

- **RVW-007 [MED]** — `loadExpenses()` called in the **render body** (`src/pages/AddExpense.tsx:11`), running the migration side-effect during render (doubled under StrictMode). Move to `useState(() => …)`/effect. *(architect, code-reviewer, requirements-analyst)* · TASK-008
- **RVW-008 [MED]** — Delete path **ignores `SaveResult`** (`src/pages/Home.tsx:24-27`); over-cap migrated data can make the save silently no-op while the UI updates (UI/storage divergence). Handle `!result.ok`. *(code-reviewer, devil-advocate)* · TASK-008
- **RVW-009 [MED]** — Capacity guard not **boundary-tested** (exactly 4096 accept vs 4097 refuse); `isNearCapacity` threshold untested. *(test-strategist)* · TASK-008
- **RVW-010 [MED]** — **Migration edge cases untested** (over-cap legacy → legacy key kept but UI shows unpersisted data; corrupt legacy → rows silently dropped; no second-call proof of "once"). *(test-strategist, security-auditor, requirements-analyst)* · TASK-008
- **RVW-011 [MED]** — `isNearCapacity` banner is **unreachable through the normal write path** (36 rows ≈ 4042 B already exceeds the 4096 write cap, so the 3686–4096 band is never persisted by adds) — REQ-007 AC4 only weakly satisfied. *(devil-advocate)* · TASK-008
- **RVW-012 [MED]** — **Banner markup/string duplicated** across `AddExpense.tsx`/`Home.tsx` + `CAPACITY_MESSAGE` (3 near-identical strings → drift). Extract a `<CapacityWarning/>` + one constant. *(code-reviewer)* · TASK-008
- **RVW-013 [MED]** — Save-failure alert is announced (`role="alert"`) but **focus is not moved** to it, and the advisory banner vs the error are **visually identical** (UXH-002 half-landed). *(ux-advocate)* · TASK-008
- **RVW-014 [MED]** — Validation error **not associated to its field** (`aria-describedby` missing; message sits at form top) — WCAG 3.3.1/1.3.1 (UXH-005 not landed). *(ux-advocate)* · TASK-008
- **RVW-015 [MED]** — REQ-007 AC4 threshold **ambiguous** ("approaches 4 KB"); code hard-codes 90% of 4096 → not testable as written. *(requirements-analyst)* · TASK-008
- **RVW-016 [MED]** — REQ-101 AC **unenforceable** (no CI coverage threshold; self-admitted, accepted in DEC-004). Add vitest thresholds or reword. *(requirements-analyst)* · TASK-006
- **RVW-017 [MED]** — **DEC-008 is stale** — it records the migration mitigation as declined, but the code *implements* it (`if (saveExpenses(migrated).ok) localStorage.removeItem(...)`). Reconcile. *(requirements-analyst)* · TASK-008
- **RVW-018 [MED]** — **Migration behaviour untraced to any REQ** (new user-visible behaviour; only design/task-level). Add a REQ-007 clause or record the derivation. *(requirements-analyst)* · TASK-008
- **RVW-019 [MED]** — **DEC-005 wording** ("every-request transmission moot — no server") is contradicted by the project's own Dockerfile/`/gse:deploy` path; the log-exposure mitigation should be an explicit deploy-checklist item. *(devil-advocate)* · TASK-008

---

## LOW

- **RVW-020 [LOW]** — Unguarded cookie-name regex (`.` in `calcapp.expenses` is a wildcard; can match `calcappXexpenses`). Escape the key. — `src/storage.ts:59` *(code-reviewer, security, architect, test-strategist)* · TASK-008
- **RVW-021 [LOW]** — Policy tests miss dynamic `import()` / `require()` and depend on `process.cwd()`. — `tests/policy/*` *(architect, test-strategist)* · TASK-006
- **RVW-022 [LOW]** — Design contract drift: `isNearCapacity` / `MAX_COOKIE_BYTES` exported but not in `design.md` Interface Contracts. *(code-reviewer, architect)* · TASK-005
- **RVW-023 [LOW]** — Type ownership drift: `Expense` is defined in `storage.ts`, but the design table assigns it to `expense.ts`. *(architect)* · TASK-005
- **RVW-024 [LOW]** — Misleading test name ("spaces, commas and quotes" — data contains none). — `tests/storage.test.ts:86` *(code-reviewer)* · TASK-008
- **RVW-025 [LOW]** — TST-id mapping missing for TST-001..006, 008, 011 (retrofit; add `// TST-00X` headers or map by file). *(test-strategist)* · TASK-006
- **RVW-026 [LOW]** — Banner lacks a recovery link ("Manage expenses"); advisory `role="status"` + failure `role="alert"` can overlap on one action. *(ux-advocate)* · TASK-008
- **RVW-027 [LOW]** — Warning surface has no non-colour glyph/emphasis (⚠ dropped from the preview). *(ux-advocate)* · TASK-008
- **RVW-028 [LOW]** — `crypto.randomUUID()` has no non-secure-context fallback (SEC-005 carried as an open TODO). *(security, devil-advocate)* · TASK-008
- **RVW-029 [LOW]** — CSP (SEC-004) not delivered; must be set at the static server/proxy (deployment requirement). *(security)* · TASK-008
- **RVW-030 [LOW]** — TASK-001..005 backlog state not advanced (still `planned`); TASK-003 AC stale ("localStorage"). *(requirements-analyst)* · TASK-001..005
- **RVW-031 [LOW]** — Retrofit framing: 14/10 pts, 4 of which are non-artefact code/tooling (TASK-007/008) — "documentation sprint" no longer accurate. *(devil-advocate)* · PLN-001

---

## Triage (Spec §14 / design §10.1)

HIGH or MEDIUM findings exist → **FIX is inserted** before DELIVER. `/gse:fix` should at minimum resolve **RVW-001** and **RVW-002** (execution-confirmed bugs) plus **RVW-003/004** (contract/evidence). TOP-3 by impact:

1. **RVW-001** — crash-on-load regression (data-integrity / availability).
2. **RVW-002** — crash-on-malformed-cookie (violates REQ-007 AC2).
3. **RVW-004** — the reviewed tree is not the locked tree; the "0 advisories" claim is unproven.
