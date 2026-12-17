# Planner: open questions and best-guess decisions

The session ran unattended, so no questions were asked. Each entry is a decision I made on a best guess, with the reason. Please confirm or overturn them.

## Setup

1. **Branch base.** `feat/planner` is cut from `feat/recurrence-input` (PR #76), because the Temporal setup (tsconfig `lib`, polyfill in the test-wrapper and docs) only exists there. Once #76 merges, rebase onto `main`.
2. **Node in the cloud box.** Node was not installed, so I put it in `~/.local/node` along with a user-space `libatomic`. This only affects that machine.
3. **Spec and notes are force-added.** `docs/superpowers/` is git-ignored. The spec and this file are force-added on the branch so they survive the ephemeral container. **Drop that commit before merging.**

## API and naming

4. **"Kind" → "type".** Items carry `type: 'event' | 'task' | …` instead of `kind`, because `kind` is already JigBase's theme-variant input. Registry: `PlannerItemType`, `providePlannerItemTypes()`, `*jigPlannerItemType`.
5. **The header is its own component.** `jig-planner-header` takes the planner (`[planner]="p"`) instead of being built into `jig-planner`. That way apps can place, replace or omit the navigation. **Decided: keep it separate.**
6. **Agenda view.** **Decided: added.** `view="agenda"` lists the next `agendaDays` days (30 by default) grouped by day, skips empty days and drills into a day from its date. Items aren't draggable there; ArrowUp/ArrowDown move between them.
7. **`itemActionTriggered`** is the output for actions inside an item template, such as ticking a task off (`action: 'toggle'`). The core still does not change the task; the app writes `done` back.
8. **`days` is dropped** in favour of `hiddenDays` (a work week is `[6, 7]`). The responsive 3-day fallback was dropped too: columns get a minimum width and the grid scrolls sideways.
9. **The preview lingers 1500 ms** after an emit, or until `items` changes, so an applied edit doesn't flash back to the old place.
10. **Planner strings live in jig's `I18n`.** **Decided: make jig i18n extensible.** `@awdlab/jig/i18n` gained `registerTranslationNamespace` / `extendTranslationNamespace`, the augmentable `JigTranslationNamespaces` and the `translationNamespaces` config option. The planner registers its strings under `planner` (`translations.planner_*`, `I18n.namespace('planner')`). The strings follow the jig language, `locale` only affects `Intl` formatting, and placeholders are `{{ name }}`.

## Behaviour

11. **Keyboard edits are previewed until Enter.** **Decided: confirm.** Shift+Arrow and Shift+Alt+Arrow move a preview and announce it; Enter emits one `itemMoved`/`itemResized`, while Escape, a pointer press or focus leaving the planner drops it.
12. **Tasks toggle with Control+Enter** (or Meta+Enter). The checkbox itself is pointer-only and `aria-hidden`, so each item stays one tab stop; item types declare such shortcuts with `keyActions`. **Decided: fine for now.**
13. **Multi-day timed items stay in the time grid,** split at each midnight. **Decided: not in the all-day row.** They still show as bars in the month view.
14. **The drag ghost overlays lane 0** in the all-day row and month weeks, instead of re-laying out the other bars while dragging.
15. **Month drill-down from the keyboard is Alt+Enter.** Enter on a month day emits `slotClicked` (for creating), Alt+Enter opens the day view. The day numbers are pointer shortcuts hidden from screen readers.
16. **ARIA:** slots, month cells and all-day cells are `role="button"` with a roving tabindex, not a full ARIA grid. Only the year view uses `role="grid"`. axe's `target-size` rule is excluded in the a11y tests: 15-minute slots are smaller than 24 px by design.

17. **Readonly and dragging.** In `readonly`, a press-drag-release on empty space counts as a click (`slotClicked`) instead of doing nothing.
18. **Server rendering.** Without `date` and `timeZone`, the server renders "today" in its own clock and zone, which can differ from the user's. The TSDoc says to set both for SSR; the client corrects it after hydration. **Decided: documenting it is enough.**

## Theming

19. **All-day bars are tinted, not filled,** with a 3px calendar-coloured start border. Filled bars failed contrast with light calendar colours.
20. **Shade's planner tokens** use Shade's `accent` for hover and `primary` for the today marker and selection, since Shade's accent is a neutral grey.
21. **CSS variables:** `--jig-planner-color` (per item/calendar), `--jig-planner-slot-height`, `--jig-planner-lane-height`, `--jig-planner-column-min`, `--jig-planner-gutter` and friends are the theming knobs. Are these names fine, or should they follow another scheme?
22. **The year view's overflow ring** marks days with items from more than three calendars (only three dots are shown).

## Tooling

23. **Harness selectors are strings** (`.jig-planner-item`) so `@awdlab/jig-playwright` doesn't depend on `@awdlab/jig-planner-themes`.
24. **API docs generator.** `tools/api-docs-gen.ts` now also reads `packages/planner/src` and renames its modules to `jig-planner/…`, so `{{ api: … }}` works for planner classes.
25. **`withPlanner` in the docs theme picker,** so every docs page renders planner demos in the selected theme.
26. **`tools/controls-post-build.ts` takes the package folder as an argument** so the planner reuses it.
27. **MCP pack covers the planner.** **Decided: add it.** The pack builder serves `planner`, `planner-header`, `planner-item-type` and `planner-decoration` with their `@awdlab/jig-planner` import, the planner guides as `planner-*` concepts, and planner theme parts whose scaffolds import from `@awdlab/jig-planner-themes`.
28. **Fixed in this branch but belongs to #76:** `tests/components/calendar.test.ts` accessed `outputLog.value` instead of `['value']` (a `noPropertyAccessFromIndexSignature` error in `pnpm test:build`).
29. **Tests not run.** As asked, neither the Vitest specs nor the Playwright tests were run in the cloud session. They type-check (`tsc` on the specs, `pnpm test:build` on e2e), the libraries build in production mode, and type-aware lint is clean. Screenshot snapshots for `tests/components/planner.test.ts` don't exist yet and will be created on the first run. The new specs (`i18n.spec.ts`, `namespaces.spec.ts`, the MCP `server.spec.ts` planner cases, agenda e2e tests) are likewise unrun.
