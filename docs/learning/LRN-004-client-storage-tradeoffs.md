---
id: LRN-004
artefact_type: learning
title: "Cookies vs localStorage vs IndexedDB — choosing a client-side store"
topic: client-storage-tradeoffs
sprint: 1
status: done
mode: quick
trigger: proactive
related_activity: /gse:design
author: agent
created: "2026-12-03"
traces:
  triggered_by: [DEC-005]
  derives_from: [LRN-001]
---

# Client-side storage — cookies vs localStorage vs IndexedDB

## Key Concepts

| Store | Capacity | Sent to server? | API | Best for |
|-------|----------|-----------------|-----|----------|
| **localStorage** | ~5 MB | No | sync, simple | Simple client-only key/value |
| **Cookie** | ~**4 KB** | **Yes — every same-origin request** | string parsing | Auth/session tokens read by a server |
| **IndexedDB** | ~50 MB+ | No | async, verbose | Large structured client data |

The rule of thumb: **a cookie is for data a server needs on each request.** With no backend, a cookie is just a *tiny* client store that additionally leaks into request logs.

## How This Applies to Your Project

CalcApp has **no server**, yet DEC-005 chose a cookie for `calcapp.expenses` — so the store is capped at ~4 KB (~30–50 rows) and the payload rides every request (moot offline, real once deployed). The implementation adds a capacity guard (REQ-007 AC4) and a migration; the trade-offs are recorded in DEC-005. localStorage (the agent's recommendation) would have given ~5 MB with no transmission.

## Quick Reference Card

| Question | Answer |
|----------|--------|
| Server needs it per request? | cookie |
| Client-only, simple, < 5 MB? | localStorage |
| Client-only, large/structured? | IndexedDB |
| Cookie downside | 4 KB cap + every-request exposure |
| Migration | Read the old store once, write the new, clear the old only after a verified write |
