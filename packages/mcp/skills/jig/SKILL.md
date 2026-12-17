---
name: jig
description: Use @awdlab/jig (jig) Angular UI components correctly — discover controls, look up their real API, selectors, and theme-dependent kind/color values before writing template or component code. Use whenever building or editing Angular UI in a project that depends on @awdlab/jig.
metadata:
  version: 1
---

# Using @awdlab/jig

`@awdlab/jig` (prefix `jig`) is a signal-first Angular component library. Do
NOT guess component names, selectors, or input signatures — they are precise and
theme-driven. This project has the `@awdlab/jig-mcp` MCP server connected;
use its tools as the source of truth.

## Workflow

1. **Discover** — call `list_controls` to see every control with its selector and
   a one-line summary. Use `search_docs` when you know the goal but not the
   control ("how do I theme dark mode", "date picker").
2. **Look up the real API** — before writing any code that uses a control, call
   `get_control` with its name (e.g. `select`, `number-input`, `tooltip`). It
   returns the exact inputs/outputs, types, defaults, and usage prose.
3. **Resolve kind/color** — a control's `kind` / `color` inputs are
   **theme-dependent** (not a fixed type). Call `get_theme_options` (optionally
   scoped to a control) for the allowed values in the built-in themes. If the app
   uses a custom theme, read its `createTheme({ …, kinds, colors })` or the app's
   `JigCustomTypes` (`CustomKind` / `CustomColor`).
4. **Explain a concept** — use `search_docs` / the `jig://concept/<slug>`
   resources for cross-cutting topics (theming, colors, passthrough, state).

## Conventions to honor

- **Signals, not decorators** — controls use `input()` / `model()` / `output()`.
  Bind values two-way with the signal model, e.g. `[(value)]="mySignal"`.
- **Planner is its own subpath** — the calendar planner (`jig-planner`,
  `jig-planner-header`) comes from `@awdlab/jig/planner`, its styles from
  `@awdlab/jig/themes/nova/planner`: add them with `nova.with(novaPlanner)`. It
  never changes your items; apply the `itemMoved` / `itemResized` /
  `rangeSelected` events yourself. Look it up with `get_control` (`planner`) and
  the `planner-*` concepts.
- **Editor and chart are their own subpaths too** — `jig-editor` (Tiptap) comes from
  `@awdlab/jig/editor` with `nova.with(novaEditor)`, `jig-chart` (Chart.js) from `@awdlab/jig/chart`
  with `nova.with(novaChart)`. Look them up with `get_control` (`editor`, `chart`) and the
  `editor-*` / `chart-*` concepts.
- **Field chrome** — wrap form controls (`jig-select`, `input[jigInput]`,
  `input[jigNumberInput]`, …) in `jig-input-field` for label/hint/error.
- **The id lives on the control** — `id` on a `jigInput`, `inputId` on every
  other control; the `jig-input-field` label follows it. For an external label
  use `<label [jigFor]="control">` (from `@awdlab/jig/directives`): it names and
  focuses any control, including ones without a native input (select, slider,
  select-button, otp, …).
- **Selectors are exact** — some controls are elements (`jig-select`), others are
  attribute directives (`button[jigButton]`, `[jigTooltip]`). Copy the selector
  from `get_control`; never invent it.
- **Style through the theme**, never hardcode colors in component styles.

## Rule

Never write code using a jig control whose API you have not confirmed via
`get_control` in this session. Verify, then write.
