Complex controls are jig controls that don't fit into `@awdlab/jig` itself. They
are either **large** — composed of many parts with their own data model and
guides — or they **wrap a third-party library** that does the heavy lifting.
Each one is its own subpath of `@awdlab/jig`, so apps only pay for the ones they import.

### How they differ from regular controls

|               | Regular controls             | Complex controls                                          |
| ------------- | ---------------------------- | --------------------------------------------------------- |
| Import        | `@awdlab/jig/<control>`      | `@awdlab/jig/planner`, `@awdlab/jig/editor` ...           |
| Themes        | Part of `@awdlab/jig/themes` | Next to the theme, e.g. `@awdlab/jig/themes/nova/planner` |
| Theme setup   | Included in every theme      | Add it with `nova.with(novaPlanner, novaEditor)` ...      |
| Dependencies  | Angular and jig only         | Some need a peer dependency such as Tiptap or Chart.js    |
| Documentation | One page with tabs           | A section with an overview, several pages and guides      |

Everything else works as usual: they extend `JigBase`, are styled through the
theme system, support dark mode, forms and i18n, and have Playwright harnesses.

### Third-party libraries

Wrappers never bundle the library. It is an optional peer dependency that you
install yourself, and it is loaded lazily the first time the control renders.
The wrapper hides the library's setup and connects it to jig's theme tokens,
translations and accessibility; the library's own API stays reachable through the
control's `instance`.

### Adding one to your app

1. Install the control's peer dependencies, if it has any.
2. Add its styles to your theme: `provideJigControls({ theme: { preset: nova.with(novaChart) } })`.
3. Import the control and use it like any other jig control.

Each section below starts with its own overview or installation notes.

### Available controls

- **Planner** — a day, week, month, year and agenda planner. Large and self-contained; no third-party library.
- **Editor** — a rich text editor wrapping [Tiptap](https://tiptap.dev).
- **Chart** — line, bar, pie and other charts wrapping [Chart.js](https://www.chartjs.org).
