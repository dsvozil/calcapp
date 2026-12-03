---
id: LRN-001
artefact_type: learning
title: "Why GSE-One runs COLLECT → ASSESS → PLAN before any code"
topic: lc01-understanding-before-building
sprint: 0
status: done
mode: quick
trigger: proactive
related_activity: /gse:collect
author: agent
created: "2026-12-03"
traces:
  triggered_by: [DEC-001]
  derives_from: []
---

# LC01 (COLLECT → ASSESS → PLAN) — Understanding Before Building

## Key Concepts

GSE-One deliberately separates **knowing** from **doing**. LC01 is the *knowing* half of a sprint:

- **COLLECT** — inventory what artefacts *actually exist* in the project and in external sources. No judgement yet, just facts: files, dependencies, git state, missing artefacts.
- **ASSESS** — measure the **gap** between what exists and the project goal. This is where "we never wrote down what 'done' means" shows up as a finding.
- **PLAN** — turn the gap into a **sized sprint**: a set of TASKs with a complexity budget (P10). The budget is what forces honest scoping.

The method's bet: front-loaded understanding — not coding speed — is what prevents the **rework spiral**.

## How This Applies to Your Project

For CalcApp, the trio ran like this at the start of sprint 1:

```
COLLECT → src/App.tsx, pages/, tests/, package.json … 48 files; no reqs.md, no design.md
ASSESS  → no REQ artefacts  ⇒  no testable definition of 'done' for any feature
PLAN    → sprint 1 = REQS → DESIGN → PRODUCE, budget ≈ 10 pts
```

The delivered v0.1 (T1–T8) shipped **without** GSE-managed artefacts, so this first GSE sprint starts from a working baseline — ASSESS finds genuine gaps rather than re-deriving requirements already met.

## Practice Exercise

_(Deep mode only — not taken.)_

## Quick Reference Card

| Concept | Summary |
|---------|---------|
| COLLECT | Facts only: what files/artefacts/deps/git-state exist |
| ASSESS | The gap between reality and the goal |
| PLAN | The gap turned into sized TASKs + a complexity budget |
| The pitfall | Treating LC01 as paperwork and jumping to PRODUCE — missing requirements resurface as expensive REVIEW/FIX rework |
| The payoff | "Done" is defined and testable *before* code exists |
