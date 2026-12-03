---
id: LRN-005
artefact_type: learning
title: "Git worktrees in practice — and the dirty-tree pitfall"
topic: git-worktrees
sprint: 1
status: done
mode: quick
trigger: proactive
related_activity: /gse:produce
author: agent
created: "2026-12-03"
traces:
  triggered_by: [TASK-008]
  derives_from: [LRN-002]
---

# Git worktrees — one working directory per branch

## Key Concepts

A **worktree** is a second checkout of the same repository on a different branch, in its own directory (`.worktrees/<name>`). It lets you switch tasks *without* `git stash`/`git switch` — each task has its own folder. GSE-One's Full mode uses one worktree per task (`git.strategy: worktree`).

- Create: `git worktree add .worktrees/<name> <branch>`
- List: `git worktree list`
- Remove: `git worktree remove .worktrees/<name>` (the branch must not be checked out elsewhere)

## How This Applies to Your Project

Sprint 1 ran TASK-006/007/008 in three worktrees. Two pitfalls appeared:
1. **`node_modules` is per-checkout** — the worktrees had none, so they symlinked the main one, which was a *stale* version (→ RVW-004 evidence drift). Fix: `npm ci` per worktree.
2. **A dirty tree blocks `git switch`** — a modified file made the switch to the integration branch abort, and the next command ran on the wrong branch. Fix: commit/stash before switching.

## Quick Reference Card

| Command | Effect |
|---------|--------|
| `git worktree add <dir> <branch>` | new checkout on `<branch>` |
| `git worktree list` | show all checkouts |
| `git worktree remove <dir>` | delete a checkout |
| Pitfall 1 | install deps per worktree (`npm ci`) |
| Pitfall 2 | commit/stash before `git switch` |
