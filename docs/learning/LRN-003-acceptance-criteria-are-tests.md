---
id: LRN-003
artefact_type: learning
title: "Why your acceptance criteria ARE the future tests"
topic: acceptance-criteria-are-tests
sprint: 1
status: done
mode: deep
trigger: proactive
related_activity: /gse:reqs
author: agent
created: "2026-12-03"
traces:
  triggered_by: [REQ-001, REQ-101, DEC-004]
  derives_from: [LRN-001, LRN-002]
---

# Acceptance Criteria → Tests — The Test-Driven Bridge

## Key Concepts

A requirement isn't "done" until we can state **how we'll know it works**. In GSE-One, the
Given/When/Then acceptance criteria in `reqs.md` are not documentation — they are the
**executable specification**. REQS runs first so the criteria set the target; TESTS/PRODUCE
only execute it.

Two rules that make the bridge real:

1. **The test name is the criterion in plain words** — if you can't name the test after the criterion, the criterion is vague.
2. **Fail-first matters** — the test must fail before the code exists. A test that passes before you write anything isn't testing the criterion (it may be testing nothing).

This is why `/gse:reqs` Step 7.5 runs a quality audit: vague criteria ("fast", "accurate") can't be turned into a test, because they have no observable outcome.

## How This Applies to Your Project

Worked example — **REQ-006 (delete with confirmation)**:

```
Criterion:
  Given window.confirm → true, when I delete an expense,
  then only that expense is removed from list + storage, and the total updates

→ test (written first, red):
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  saveExpenses([food42, transport7]); render(<Home />)
  await user.click(screen.getByRole('button', { name: /delete/i }))
  expect(loadExpenses()).toEqual([transport7])
  expect(screen.getByText('7.50 €')).toBeInTheDocument()

→ code that makes it green.
```

The existing v0.1 tests (`tests/Home.test.tsx`, `tests/expense.test.ts`, …) are exactly this:
criteria expressed as executable assertions. The retrofit sprint's job is to make the *link*
explicit — the REQ→test traceability matrix in `reqs.md`.

## Practice Exercise

Take **REQ-005 (empty state)**: *"Given no stored expenses, then the dashboard reads
'No expenses yet' and the total is `0.00 €`."*

Sketch the test: (a) setup, (b) the assertion(s), (c) one edge case — what if storage holds
**corrupt** data rather than nothing? (That edge case is REQ-007's load-time validation:
`loadExpenses()` returns `[]` for corrupt JSON, so the empty state must render for both.)

## Quick Reference Card

| Concept | Summary |
|---------|---------|
| AC = executable spec | Given/When/Then becomes the validation test verbatim |
| Name the test after the criterion | If you can't, the criterion is too vague |
| Fail-first | A test that passes before the code tests nothing |
| Boundary/herkin | "empty" vs "corrupt" are different inputs → different ACs (RQ-002 was exactly this gap) |
| Traceability | `tested_by` links REQ → test; DELIVER blocks on uncovered `must` REQs |
