---
id: LRN-002
artefact_type: learning
title: "Why PLAN fixes the sprint's size and shape now"
topic: plan-complexity-budget
sprint: 0
status: done
mode: quick
trigger: proactive
related_activity: /gse:plan
author: agent
created: "2026-12-03"
traces:
  triggered_by: [LRN-001]
  derives_from: []
---

# PLAN — Sizing a Sprint (complexity points, budget, workflow.expected)

## Key Concepts

A **complexity point** measures *coupled* effort — code + AI generation + human review — not raw size. Indicative anchor: **≈ 1 pt ≈ 1 pair-session hour**. Full-mode default budget: **10 pts/sprint**.

The three things PLAN fixes:

1. **Sizing** — every selected TASK gets an integer complexity value (P10 unit).
2. **The activity sequence** (`workflow.expected`) — the mode-dependent list of activities the sprint will run, with conditional skips resolved *now* (e.g. `preview` skipped for non-UI domains; `fix` inserted only *after* REVIEW if it finds HIGH/MEDIUM issues).
3. **Promotion** — the sprint counter moves `0 → 1`; `plan.yaml` becomes the single source of truth for the sprint.

The budget is a **directional scope limit**, not a precise wall.

## How This Applies to Your Project

CalcApp sprint 1 — the shape PLAN picks:

```
workflow.expected: REQS → DESIGN → TESTS → PRODUCE → REVIEW → DELIVER
budget ≈ 10 pts, spread across the sprint's TASKs
branches: gse/sprint-01/<type>/<name>   (planned here, created at PRODUCE)
```

Because CalcApp has a UI (`web` domain), `preview` stays in the sequence. A CLI/API project would have it moved to `workflow.skipped` with a reason.

## Practice Exercise

_(Deep mode only — not taken.)_

## Quick Reference Card

| Concept | Summary |
|---------|---------|
| Complexity point | Coupled effort (code + AI + review); ≈ 1 pair-session hour |
| S/M/L anchors | 1 pt < 2 h · 3 pt 2–8 h · 5 pt > 8 h (consider splitting) |
| Budget | Directional scope cap; default 10 pts/sprint (Full) |
| Over budget | Defer (preferred) / split / accept with risk — never silently proceed |
| workflow.expected | Fixed at PLAN; conditional skips resolved now, `fix` inserted post-REVIEW |
| Promotion | Sprint counter 0 → 1 is the PLAN act |
