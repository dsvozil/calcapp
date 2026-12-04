---
marp: true
title: "CalcApp v0.1 — from tasks to requirements"
description: "How the T1–T8 development tasks became user stories REQ-001…REQ-007"
author: "AI4SE — edition 2"
theme: default
paginate: true
---

<!--
Presentation source. Markdown slides, ready to render to a single HTML file later
(Marp: `marp docs/slides-v0.1-tasks-to-requirements.md -o slides.html --html`, or
reveal.js). Slides are separated by `---`; the notes in these HTML comments are
speaker notes. Values are taken verbatim from docs/plan.md (T1–T8) and
docs/sprints/sprint-01/reqs.md (REQ-001…REQ-007, REQ-101).
-->

# CalcApp v0.1 — from tasks to requirements

### How T1–T8 became user stories REQ-001…REQ-007

AI4SE — Generative Software Engineering

<!-- What this deck shows: the same v0.1 behaviour, written twice — once as day-2 *tasks*, once as GSE-One *requirements*. The value is seeing the transformation. -->

---

## The same app, two languages

| Day 2 — plan (`docs/plan.md`) | Day 3+ — requirements (`reqs.md`) |
|---|---|
| **Tasks** T1–T8: what to build | **Requirements** REQ-001…007: who needs what, and why |
| Written *before* coding, to be split and executed | Written as *user stories*, to be traced and tested |
| "Expense model and validation" | "As an app user, I want invalid input rejected…" |
| One unit of **work** | One unit of **user value** |

> A task tells the agent what to type. A requirement tells everyone what "done" means.

<!-- The day-2 plan was implementation-shaped: components, helpers, flows. The requirement set re-expresses the same behaviour around the user and attaches testable acceptance criteria. -->

---

## The raw material — T1–T8 as-is

From `docs/plan.md` (tag `v0.1`), tasks were the atomic split of the plan:

| # | Task | Branch |
|---|---|---|
| T1 | Expense model and validation | `feat/expense-model` |
| T2 | Money helpers | `feat/money-helpers` |
| T3 | Save and load expenses (localStorage) | `feat/expense-storage` |
| T4 | Two pages and navigation | `feat/routing` |
| T5 | ExpenseForm component | `feat/expense-form` |
| T6 | Add flow: form → storage → home | `feat/add-expense-flow` |
| T7 | Dashboard list and total | `feat/dashboard` |
| T8 | Delete an expense with confirmation | `feat/delete-expense` |

<!-- Read this slide as "what exists today". Each task has an acceptance line and a branch. Note the tasks are named by *artefact* (model, helpers, component, flow) — the vocabulary of the code, not of the user. -->

---

## What changes in the transformation

| Keep | Add / change |
|---|---|
| The behaviour (nothing new is built) | An explicit **actor** ("the app user") |
| The acceptance checks | A **rationale** ("so that…") |
| The branch-per-task discipline | A **numbered identity** (REQ-nnn) for traceability |
| | A **direction**: from the user inward, not from the code outward |

<!-- The transformation is a re-framing, not new scope. The retrofit sprint formalises what v0.1 already does. Key idea: requirements are traceable and testable, tasks are disposable. -->

---

## US-1 / REQ-001 — Two pages with navigation

> **As an app user**, I want to navigate between a Dashboard (`/`) and an Add Expense page
> (`/add`), **so that** viewing is separated from data entry.

**Acceptance criteria**

1. Requesting `/add` (via `createMemoryRouter`) shows the heading "Add Expense".
2. Every page offers links "Dashboard" (`/`) and "Add Expense" (`/add`).

*From:* plan **T4** · `feat/routing`

---

## US-2 / REQ-002 — Add an expense

> **As an app user**, I want to record an expense through a labelled form (amount, category,
> date), **so that** I can log my spending.

**Acceptance criteria**

1. Amount, category and date are exposed as labelled fields.
2. Submitting `42.5` / `Food` / `2026-11-10` calls `onAdd` once with exactly those values.
3. A successful submit from `/add` lands on `/` and stores exactly one expense
   (id generated in the handler, so StrictMode's double render does not duplicate it).

*From:* plan **T5, T6** · `feat/expense-form`, `feat/add-expense-flow`

<!-- Two tasks, one story: T5 builds the form, T6 wires it to storage and navigation. Story = the user's "add an expense" outcome. -->

---

## US-3 / REQ-003 — Expense validation

> **As an app user**, I want invalid input rejected with a clear first-offender message,
> **so that** corrupt or meaningless data does not enter the store.

**Acceptance criteria**

1. `{42.5, 'Food', '2026-11-10'}` is accepted.
2. Amount `0`, `-1`, `'abc'`, an empty category, or an empty date is rejected, with a
   message for the first offending field.
3. A rejected field is marked `aria-invalid` and shows the message.

*From:* plan **T1** · `feat/expense-model`

---

## US-4 / REQ-004 — Dashboard list and month total

> **As an app user**, I want to see all expenses newest-first with the total for the current
> calendar month, **so that** I know what I spent.

**Acceptance criteria**

1. `42.50 Food` this month + `7.50 Transport` last month → both listed newest-first, total `42.50 €`.
2. `formatAmount(42.5)` → `'42.50 €'` (plain `toFixed`, no locale/narrow no-break spaces).
3. `monthTotal(expenses, '2026-11')` sums only that month.
4. A row renders as `42.50 € — Food — 2026-11-10`.

*From:* plan **T2, T7** · `feat/money-helpers`, `feat/dashboard`

<!-- T7 serves two stories: US-4 (the list) and US-5 (the empty state). One task can carry more than one bit of user value. -->

---

## US-5 / REQ-005 — Empty state

> **As an app user**, I want a clear message when there is nothing to show, **so that** the
> first screen is not blank or ambiguous.

**Acceptance criteria**

1. With no stored expenses, the dashboard reads "No expenses yet" and the total is `0.00 €`.

*From:* plan **T7** · `feat/dashboard`

---

## The running app — empty state (this session)

![CalcApp dashboard, empty state](img/calcapp-dashboard.png)

_Dashboard at http://localhost:5173/ — "No expenses yet", total `0.00 €`, nav links
**Dashboard** / **Add Expense**._ *(US-5 / REQ-005; also REQ-001, REQ-004.)*

---

## The running app — expenses listed (this session)

![CalcApp dashboard listing two expenses](img/calcapp-dashboard-expenses.png)

_Two expenses just added through the **Add Expense** form and shown newest-first:
`17.00 € — Food — 2026-11-27` and `12.15 € — Food — 2026-11-26`, each with a **Delete**
button. Total `0.00 €` because both dates are in November and "this month" is December._

*(US-4 / REQ-004; the row format is `amount — category — date`, US-4 AC4. Not deleted —
the two rows stay in the store.)*

---

## US-6 / REQ-006 — Delete an expense with confirmation

> **As an app user**, I want to remove a single expense after confirming, **so that** I can
> correct data-entry mistakes without clearing everything.

**Acceptance criteria**

1. `window.confirm` = `true` → only that expense leaves the list and storage; the total updates.
2. `window.confirm` = `false` → list, total and storage are unchanged.

*From:* plan **T8** · `feat/delete-expense`

---

## US-7 / REQ-007 — Persistence and load-time validation

> **As an app user**, I want my expenses to persist across reloads, with corrupted data
> handled safely, **so that** I have durability offline without a server.

**Acceptance criteria**

1. `loadExpenses()` returns exactly what `saveExpenses()` wrote.
2. A missing key or corrupt JSON under `calcapp.expenses` → `loadExpenses()` returns `[]`.
3. Invalid stored rows are dropped on load, not breaking the page.

*From:* plan **T3** · `feat/expense-storage`

> **Amended at DESIGN:** the mechanism changed from `localStorage` to a **browser cookie**
> — DEC-005 (see the DESIGN slide below).

---

## REQ-101 — the non-functional story

> **As the team maintaining CalcApp**, I want statement coverage of `src/` to stay at or
> above 90%, **so that** the retrofit does not silently lose coverage.

**Acceptance criteria**

1. `npm run test:coverage` → statements for `src/` ≥ 90%.
2. No `src/` file is absent from the coverage table.

*Non-functional requirements are stories too — same sentence, a measurable target.*

---

## The mapping — tasks → stories → requirements

| Plan task | User story | Requirement |
|---|---|---|
| T1 — Expense model and validation | US-3 | REQ-003 |
| T2 — Money helpers | US-4 | REQ-004 |
| T3 — Save and load expenses | US-7 | REQ-007 |
| T4 — Two pages and navigation | US-1 | REQ-001 |
| T5 — ExpenseForm component | US-2 | REQ-002 |
| T6 — Add flow | US-2 | REQ-002 |
| T7 — Dashboard list and total | US-4, US-5 | REQ-004, REQ-005 |
| T8 — Delete an expense | US-6 | REQ-006 |
| — (new NFR) | US-NFR-1 | REQ-101 |

*Many-to-many by design: tasks are units of work; stories are units of value.*

---

## DESIGN asks what REQ assumed

The REQ stage **inherited** v0.1's mechanism: persistence was written as `localStorage`
(`calcapp.expenses`) because that is what the code did — the mechanism was never put to me
as an explicit question.

At DESIGN (Step 4) the agent asked the persistence question **explicitly**
("`localStorage`, IndexedDB, or server-side?"). I chose a **browser cookie**.

- **DEC-005** — persistence = browser cookie, *superseding v0.1's `localStorage`*.
- Consequences: ≈4 KB cap (silent-loss risk), cookie is script-readable (XSS, no
  `HttpOnly` client-side), existing data must be migrated; reversibility = medium.
- Follow-through: REQ-007 amended (cookie, + capacity guard), new **TASK-008**
  (`feat/cookie-storage`).

> **Lesson:** an implicit assumption survives until someone asks. REQ framed *what*;
> DESIGN forced the *how* — and the answer changed.

<!-- Point for the audience: the retrofit REQ stage was descriptive (it just recorded localStorage), so the mechanism was never a decision. Only DESIGN's explicit question made it one — that is why Gates and elicitation exist. -->

---

## Traceability is the point

```
REQ-003 (validation) ── derives_from ──▶ TASK-001
REQ-004 (dashboard)  ── derives_from ──▶ TASK-002, TASK-004
REQ-007 (storage)    ── derives_from ──▶ TASK-003
REQ-007 (cookie)     ── changed_by   ──▶ DEC-005 / TASK-008
REQ-101 (coverage)   ── derives_from ──▶ TASK-006
                         REQ-nnn ── tested_by ──▶ TST-nnn
```

- `derives_from` — where the requirement came from (the plan / the code).
- `tested_by` — the test that proves it.
- A `must` requirement with no test is a **DELIVER blocker**, not a cosmetic gap.

<!-- This is the direction the retrofit inverts: TASKs derive from existing code, and REQs formalise it. The matrix is what makes the transformation auditable. -->

---

## The review caught six HIGH findings

`/gse-review` produced **31 findings — 6 HIGH · 13 MEDIUM · 12 LOW**. The six HIGH, and how
they were fixed:

| ID | Finding | Fix | Commit |
|---|---|---|---|
| RVW-001 | Non-string `date` in stored JSON crashes `loadExpenses()` | type-guard `raw.date` before `validateExpense` | `da29eac` |
| RVW-002 | Unguarded `decodeURIComponent` throws on a malformed cookie | `try/catch` → treat as absent (`[]`) | `da29eac` |
| RVW-003 | Cookie write omitted `Max-Age` (design/DEC-005 claimed it) | write `Max-Age=90 days` | `da29eac` |
| RVW-004 | Evidence ran on vitest 4.0.18, not the bumped 4.1.12 | reconcile the tree with `npm ci`, re-audit | operational (no commit) |
| RVW-005 | Over-capacity warning UI (REQ-007 AC4) had no test | add `tests/capacity.test.tsx` | `da29eac` |
| RVW-006 | REQ traceability matrix empty, `tested_by` never populated | populate matrix + `tested_by` | `fa7c4e8` |

> RVW-001 and RVW-002 were **execution-confirmed bugs** — a crash on load and a crash on a
> malformed cookie. The review found them *before* a user did.

<!-- Ties the deck together: REQ-007 is the requirement the review checks the code against, and the devil's advocate appears on RVW-003/004. -->

---

## Takeaway

1. The day-2 plan said **what to build**; the requirements say **who it is for and why**.
2. Nothing new was built — the transformation buys **traceability and a testable definition of done**.
3. Tasks are disposable; requirements survive the sprint. Write tasks to work, requirements to last.
4. A Gate you always accept is not a Gate: at least one change or refusal per activity.
5. REQ records what you asked; **DESIGN exposes what you assumed** — so ask the *how*, too.
6. The review is where requirements meet code: every HIGH/MEDIUM finding must be **fixed, dismissed with a reason, or sent back** — never ignored.

**Next:** the same cycle, on your own project.

<!-- Close by pointing learners to docs/user-stories.md (the prose version) and docs/sprints/sprint-01/reqs.md (the source of truth). -->
