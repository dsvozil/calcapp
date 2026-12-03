# Finding — The dashboard total that "wasn't computed"

> **Sprint 1 · post-delivery finding (spec-vs-reality gap)**
> Captured 2026-12-03 for the presentation. Status: **confirmed**, fix not yet applied
> (sprint 1 is delivered/frozen — a fix goes via `/gse:task --quick` or a successor sprint).

## The symptom

The CalcApp dashboard lists two expenses but shows a total of zero:

```
CalcApp
Total: 0.00 €

17.00 € — Food — 2026-11-27   Delete
12.15 € — Food — 2026-11-26   Delete
```

A list of `17.00 € + 12.15 €` next to `Total: 0.00 €` **looks like the total isn't computed**.

## Root cause (confidence: Verified)

The total **is** computed — but scoped to the **current calendar month**, not the list. The
dashboard renders **all** expenses while the total sums **only the current month's**. Today is
**2026-12-03**, so the current month is `2026-12`; both expenses are dated **November 2026**,
so they are filtered out.

Evidence (reproduced):

```
today = 2026-12-03
current month = 2026-12
total for CURRENT month    : 0.00     ← what the UI shows
total for the rows' month  : 29.15    ← what the user expects
```

Relevant code:

```ts
// src/money.ts
export function monthTotal(expenses: readonly ExpenseDraft[], month: string): number {
  return expenses
    .filter((expense) => expense.date.slice(0, 7) === month)
    .reduce((total, expense) => total + expense.amount, 0)
}

// src/pages/Home.tsx
const total = monthTotal(expenses, currentMonth())   // currentMonth() = "YYYY-MM" of *now*
...
<p>Total: {formatAmount(total)}</p>
```

This is **v0.1's documented behaviour** (`README.md`: *"the total for the current month"*;
`docs/plan.md` T7). It predates GSE-One — sprint 1 only added the capacity banner. It is not a
regression.

## Why the review didn't catch it — honest analysis

Three blind spots, all in the review:

1. **The acceptance test freezes the clock.** `tests/Home.test.tsx` calls
   `vi.setSystemTime('2026-11-10')` and seeds *one current-month + one last-month* expense →
   asserts `42.50 €`. The test **encodes** the current-month rule, so it passes and never
   exercises "all listed expenses fall outside the current month".
2. **No test covers that real-world state.** The review's `test-strategist` flagged
   *boundary/empty* gaps generally (RVW-009/010) but not this "different month" case; the
   `requirements-analyst` traced REQ-004 as satisfied against the spec.
3. **Nobody challenged the spec/UX.** The review verified the code *against* the requirements —
   but the requirement itself ("month total", the bare label `"Total:"`) is what produces the
   confusion. The `ux-advocate` reviewed the new capacity banner, not this pre-existing label.

**Lesson:** *the review checks conformance, not whether the requirement is a good idea.*
Feed this into the next `/gse:compound`.

## The decision (Patch — pending)

Is this the intended behaviour?

| Option | Change | Scope |
|--------|--------|-------|
| **A** (recommended) | Keep the current-month total, **fix the label**: `Total this month: 0.00 €` | ~1 line + a test — `/gse:task --quick` |
| **B** | Change the total to **sum the list** (all-time) | Requirements change (REQ-004) — successor sprint |
| **C** | Both — label **and** a per-month view | Successor sprint |

Since sprint 1 is **delivered and frozen** (`plan.yaml.status: completed`), the sanctioned paths
are `/gse:task --quick` (≤1 pt, nothing security-sensitive) for A, or a successor sprint for B/C.

---

### One-line takeaway for the presentation

> A green test suite (50/50, 96% coverage) proved the app matched its spec — and the spec was the
> bug. The review verified conformance; it took a human looking at the running app to see that
> "Total: 0.00 €" under a list of expenses is wrong. **Tests prove what you tested, not what you
> should have.**
