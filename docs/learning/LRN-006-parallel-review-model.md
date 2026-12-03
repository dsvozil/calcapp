---
id: LRN-006
artefact_type: learning
title: "Why six review perspectives catch what tests miss"
topic: parallel-review-model
sprint: 1
status: done
mode: quick
trigger: proactive
related_activity: /gse:review
author: agent
created: "2026-12-03"
traces:
  triggered_by: [RVW-001, RVW-002]
  derives_from: [LRN-003]
---

# The parallel review model — many lenses, one verdict

## Key Concepts

GSE-One REVIEW runs **independent perspectives**, each a fresh read-only agent:
`code-reviewer`, `security-auditor`, `requirements-analyst`, `architect`, `test-strategist`, `ux-advocate` — then a **Devil's Advocate** (P16) that challenges the agent's own reasoning and assumptions.

Why it works: each lens asks a different question, so a defect invisible to one is caught by another. The orchestrator merges and de-duplicates the findings; reviewers never edit files.

## How This Applies to Your Project

Sprint 1's suite was 96% covered and **green** — yet REVIEW found **31 issues**, including two **execution-confirmed crashes** (`loadExpenses` threw on a non-string `date` and on a malformed cookie). A reviewer *reproduced* them; the tests never did, because they only fed well-shaped data. The Devil's Advocate also caught that the code had drifted from its own design docs (missing `Max-Age`).

Lesson: **green tests prove what you tested, not what you didn't.** Review is the complement, not a duplicate.

## Quick Reference Card

| Perspective | Asks |
|-------------|------|
| code-reviewer | is it clean/correct? |
| security-auditor | what can be abused? |
| requirements-analyst | was it asked for? |
| architect | does it match the design? |
| test-strategist | do the tests actually test? |
| ux-advocate | can users operate it? |
| devil-advocate | is the agent fooling itself? |
