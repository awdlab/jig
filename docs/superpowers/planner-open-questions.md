# Planner: open questions and best-guess decisions

The session ran unattended, so no questions were asked. Each entry is a decision I made on a best guess, with the reason. Please confirm or overturn them.

## Setup

1. **Branch base.** `feat/planner` is cut from `feat/recurrence-input` (PR #76), because the Temporal setup (tsconfig `lib`, polyfill in the test-wrapper and docs) only exists there. Once #76 merges, rebase onto `main`.
2. **Node in the cloud box.** Node was not installed, so I put it in `~/.local/node` along with a user-space `libatomic`. This only affects that machine.
3. **Spec and notes are force-added.** `docs/superpowers/` is git-ignored. The spec and this file are force-added on the branch so they survive the ephemeral container. **Drop that commit before merging.**

## API and naming

4. **"Kind" → "type".** Items carry `type: 'event' | 'task' | …` instead of `kind`, because `kind` is already JigBase's theme-variant input. Registry: `PlannerItemType`, `providePlannerItemTypes()`, `*jigPlannerItemType`.
5. **The header is its own component.** `jig-planner-header` takes the planner (`[planner]="p"`) instead of being built into `jig-planner`. That way apps can place, replace or omit the navigation. Is a built-in header (or a `templateHeader` slot) preferred?
6. **No agenda/list view.** The spec has day, week, month and year. An agenda view would be a natural fifth view; I left it out.
7. **`itemActionTriggered`** is the output for actions inside an item template, such as ticking a task off (`action: 'toggle'`). The core still does not change the task; the app writes `done` back.
8. **`days` is dropped** in favour of `hiddenDays` (a work week is `[6, 7]`). The responsive 3-day fallback was dropped too: columns get a minimum width and the grid scrolls sideways.
9. **The preview lingers 1500 ms** after an emit, or until `items` changes, so an applied edit doesn't flash back to the old place.
10. **The planner has its own strings** (`providePlannerTranslations`, English and German built in) instead of the jig translation system, because it is a separate package. It picks the active jig language first.

## Behaviour

11. **Keyboard editing emits on every key press.** Shift+Arrow moves the focused item, Shift+Alt+Arrow resizes it. There is no "preview, then Enter to commit" step, which keeps the keyboard flow short but means many emits.
12. **Tasks toggle with Control+Enter** (or Meta+Enter). The checkbox itself is pointer-only and `aria-hidden`, so each item stays one tab stop; item types declare such shortcuts with `keyActions`. Is another key (Space, `x`) or a focusable checkbox preferred?
13. **Timed items of 24 hours or more go in the all-day row,** like Google Calendar. Multi-day timed items show as bars in the month view.
14. **The drag ghost overlays lane 0** in the all-day row and month weeks, instead of re-laying out the other bars while dragging.
15. **Month drill-down from the keyboard is Alt+Enter.** Enter on a month day emits `slotClicked` (for creating), Alt+Enter opens the day view. The day numbers are pointer shortcuts hidden from screen readers.
16. **ARIA:** slots, month cells and all-day cells are `role="button"` with a roving tabindex, not a full ARIA grid. Only the year view uses `role="grid"`. axe's `target-size` rule is excluded in the a11y tests: 15-minute slots are smaller than 24 px by design.

28. **Readonly and dragging.** In `readonly`, a press-drag-release on empty space counts as a click (`slotClicked`) instead of doing nothing.
29. **Server rendering.** Without `date` and `timeZone`, the server renders "today" in its own clock and zone, which can differ from the user's. The TSDoc says to set both for SSR; the client corrects it after hydration.

## Theming

17. **All-day bars are tinted, not filled,** with a 3px calendar-coloured start border. Filled bars failed contrast with light calendar colours.
18. **Shade's planner tokens** use Shade's `accent` for hover and `primary` for the today marker and selection, since Shade's accent is a neutral grey.
19. **CSS variables:** `--jig-planner-color` (per item/calendar), `--jig-planner-slot-height`, `--jig-planner-lane-height`, `--jig-planner-column-min`, `--jig-planner-gutter` and friends are the theming knobs. Are these names fine, or should they follow another scheme?
20. **The year view's overflow ring** marks days with items from more than three calendars (only three dots are shown).

## Tooling

21. **Harness selectors are strings** (`.jig-planner-item`) so `@awdlab/jig-playwright` doesn't depend on `@awdlab/jig-planner-themes`.
22. **API docs generator.** `tools/api-docs-gen.ts` now also reads `packages/planner/src` and renames its modules to `jig-planner/…`, so `{{ api: … }}` works for planner classes.
23. **`withPlanner` in the docs theme picker,** so every docs page renders planner demos in the selected theme.
24. **`tools/controls-post-build.ts` takes the package folder as an argument** so the planner reuses it.
25. **MCP pack not updated.** `@awdlab/jig-mcp` doesn't know about the planner yet. Should the planner be part of it?
26. **Fixed in this branch but belongs to #76:** `tests/components/calendar.test.ts` accessed `outputLog.value` instead of `['value']` (a `noPropertyAccessFromIndexSignature` error in `pnpm test:build`).
27. **Tests not run.** As asked, neither the Vitest specs nor the Playwright tests were run in the cloud session. They type-check (`tsc` on the specs, `pnpm test:build` on e2e), the libraries build in production mode, and type-aware lint is clean. Screenshot snapshots for `tests/components/planner.test.ts` don't exist yet and will be created on the first run.
