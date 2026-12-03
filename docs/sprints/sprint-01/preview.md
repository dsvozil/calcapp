---
gse:
  type: preview
  sprint: 1
  branch: gse/sprint-01/integration
  preview_variant: static
  status: approved
  created: "2026-12-03"
  updated: "2026-12-03"
  traces:
    derives_from: [TASK-008, PLN-001]
    implements: [REQ-007]
    tested_by: []
    decided_by: [DEC-005]
---

# Preview — Sprint 1

> **Scope.** Sprint 1 is a retrofit; its only user-visible surface is **TASK-008** — the
> storage migration to a cookie, which adds a **capacity warning** (REQ-007 AC4) and changes
> the data shape. Everything else is artefacts (REQ/DES/TST). Previews below cover TASK-008.

## UI Preview — TASK-008 (capacity warning)

```
Preview: TASK-008 — Cookie capacity warning (UI)
─────────────────────────────────────────────────

  /add  (Add Expense)                     /  (Dashboard)
  ┌──────────────────────────────┐        ┌──────────────────────────────┐
  │ Dashboard | Add Expense       │        │ Dashboard | Add Expense       │
  ├──────────────────────────────┤        ├──────────────────────────────┤
  │ ⚠ Storage almost full         │        │ ⚠ Storage almost full         │
  │   (≈4 KB cookie limit)        │        │   (≈4 KB cookie limit)        │
  │   Delete older expenses or    │        │   Delete older expenses or    │
  │   an expense may not save.    │        │   an expense may not save.    │
  ├──────────────────────────────┤        ├──────────────────────────────┤
  │ Amount  [ 42.50 ]            │        │ Total this month: 42.50 €     │
  │ Category[ Food ▾ ]           │        │ ─────────────────────────     │
  │ Date    [ 2026-11-10 ]       │        │ 42.50 € — Food — 2026-11-10   │
  │            [ Add ]           │        │                    [Delete]   │
  └──────────────────────────────┘        └──────────────────────────────┘

  Interactions:
  - Warning banner appears on BOTH pages when the encoded cookie payload ≥ ~90% of 4 KB.
  - Banner is non-blocking; the app keeps working.
  - On submit, if saveExpenses returns { ok:false, reason:'capacity' }, the form stays
    on the page and shows an inline error instead of navigating home (no silent loss).
  - Banner is role="status" (announced, not alert) — it is advisory, not an error.
```

## Data Model Preview — cookie payload

```
Preview: TASK-008 — Storage schema (data)
──────────────────────────────────────────

  Cookie: calcapp.expenses
    value = encodeURIComponent( JSON.stringify( Expense[] ) )
    attributes: Path=/; SameSite=Strict; Max-Age=<n>   (+ Secure over HTTPS)

  Expense
    id?:       string   (optional; set by the add flow)  — non-empty when present
    amount:    number   — finite, > 0
    category:  string   — ∈ { Food, Transport, Housing, Leisure, Other }
    date:      string   — non-empty; formatted YYYY-MM-DD

  Size budget: ≈4 KB per cookie → roughly 30–50 rows before the capacity guard trips.
  Migration: on first load after TASK-008, if the cookie is absent and the legacy
             localStorage key `calcapp.expenses` exists → import it, write the cookie,
             then clear the legacy key (one-shot).
```

## Feature Walkthrough — add an expense (post-migration)

```
Preview: TASK-008 — Add flow with capacity guard (feature)
──────────────────────────────────────────────────────────

  Step 1: User opens /add, enters 42.50 / Food / 2026-11-10, clicks [Add].
  Step 2: ExpenseForm validates → onAdd(draft).
  Step 3: AddExpensePage generates an id, calls saveExpenses([...current, draft]).
  Step 4: saveExpenses pre-checks encoded length.
            - Under cap  → writes the cookie, returns { ok:true } → navigate to /.
            - Near cap   → returns { ok:false, reason:'capacity' } → STAY on /add,
                           show inline "Storage almost full — expense not saved".
  Step 5: Dashboard reads loadExpenses() on mount and renders the list + month total.

  Edge cases:
  - Corrupt cookie            → loadExpenses() returns [] (no crash).
  - Legacy localStorage data  → migrated on first load, legacy key removed.
  - Over-cap delete           → deleting rows brings the payload back under the guard.
```

## Watch List

_MEDIUM UX findings from the Step 2.5 pass — to re-check at REVIEW against the built DOM (per the learner's "watch list" decision)._

- **UXH-002** — the *save-failure* inline message must be `role="alert"` (assertive) + focus moved to it; keep it visually distinct from the advisory `role="status"` banner.
- **UXH-003** — reword the banner to lead with consequence + action: *"You're running out of space — delete some old expenses or the next one may not save."* Drop "cookie"/"4 KB" from the UI.
- **UXH-004** — add a "Manage expenses" link in the banner; on save-failure keep the typed draft (form stays mounted).
- **UXH-005** — tie each validation error to its field via `aria-describedby` (not just `aria-invalid`), rendered adjacent to the field.
- **UXH-006** — derive the banner from `expenses` state so it clears reactively after a deletion.

## UX Notes

_LOW findings (Step 2.5 pass) — for visibility at PRODUCE and REVIEW._

- **[LOW]** Pin warning-surface contrast ≥ 4.5:1; keep the `⚠` glyph + wording as a non-colour signal (WCAG 1.4.3 / 1.4.1).
- **[LOW]** Add `aria-current="page"` on the active nav link and `aria-label` on `<nav>` (WCAG 2.4.8 / 2.4.1).
- **[LOW]** Provide a focus/announcement cue on SPA route change (`/add` → `/`) — heading focus or a page-loaded live cue (WCAG 2.4.3).
- **[LOW]** Add `inputMode="decimal"` / `min` to the amount field; note REQ-003 reports only the first offending field (successive errors on resubmit).
- **Positive (no action):** empty state, `window.confirm` before delete, and wrapped `<label>`+field give a solid baseline; `role="status"` for the *advisory* banner is the right choice.

## Accepted Risk

- **UXH-001 (HIGH)** — migration silent-data-loss path **accepted via DEC-008**. See `.gse/decisions.md`. The cheap mitigation (clear the legacy key only after a verified write) remains available and is preferred before any non-dev use.

## Inform-tier Decisions

_Autonomous, low-risk choices made during PREVIEW (P7). Accepted as-is at closure (spec P16)._

- Preview scoped to **TASK-008 only** — the sprint's single user-visible surface.
- Wireframes rendered as **ASCII** (not image mockups).
- Sample data **reuses the REQ values** (`42.50 / Food / 2026-11-10`) for continuity.
- The localStorage→cookie **migration is shown** in the data-model preview (visibility over omission).
