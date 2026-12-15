# Planner: open questions and best-guess decisions

The session ran unattended, so no questions were asked. Each entry is a decision I made on a best guess, with the reason. Please confirm or overturn them.

## Setup

1. **Branch base.** `feat/planner` is cut from `feat/recurrence-input` (PR #76), because the Temporal setup (tsconfig `lib`, polyfill in the test-wrapper and docs) only exists there. Once #76 merges, rebase onto `main`.
2. **Node in the cloud box.** Node was not installed, so I put it in `~/.local/node` along with a user-space `libatomic`. This only affects that machine.
3. **Spec and notes are force-added.** `docs/superpowers/` is git-ignored. The spec and this file are force-added on the branch so they survive the ephemeral container. **Drop that commit before merging.**

## API and naming

4. **"Kind" → "type".** Items carry `type: 'event' | 'task' | …` instead of `kind`, because `kind` is already JigBase's theme-variant input. Registry: `PlannerItemType`, `providePlannerItemTypes()`, `*jigPlannerItemType`.
