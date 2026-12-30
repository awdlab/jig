# AGENTS.md — Behavioral Guidelines for @awdlab/jig

> **Self-updating instruction:** When the user provides general advice, workflow preferences, or coding guidelines during conversation, add them to the **User Preferences** section below. Keep entries concise (one bullet per concept). Do not ask for confirmation — just update the file.

## Code Style & Conventions

- Angular 22, strict TypeScript (`strict`, `noImplicitOverride`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`)
- pnpm monorepo — always use `pnpm` (never npm/yarn)
- Zoneless change detection (Angular 22 default) — `ChangeDetectionStrategy.OnPush` no longer lint-enforced
- Modern Angular signals API: `input()`, `model()`, `computed()`, `signal()` — never legacy `@Input()` / `@Output()` decorators
- Selector prefix: `jig` (kebab-case for elements, camelCase for attributes)
- All controls extend `JigBase<T>` with `provideSelf(ClassName)` in providers
- Theme injection via `this.injectThemeTemplate(controlTemplate, classMapping)`
- No component-level CSS/SCSS — all styling flows through the theme system
- Tailwind CSS for utility classes in templates
- Barrel exports via `index.ts` in every feature folder under `packages/` (apps need no barrels)
- Helpers meant for consumers (e.g. `domEventHandler`, `elementSizeSignal`) live in `@awdlab/jig/api/ng`; helpers only controls use (e.g. `toggleIdRefs`, `classSignal`) live in `@awdlab/jig/utils-ng` — never in both.
- Use `@awdlab/*` path aliases for imports, never relative cross-package imports
- 2-space indentation, single quotes (oxfmt formats `.ts`/`.json`/`.md`/`.html`; config in `.oxfmtrc.json`)
- Linting via oxlint with type-aware rules (tsgolint, `--type-aware`); config in root `.oxlintrc.json`. No ESLint.

## Naming & Style Conventions

_Decided 2026-07-08 (repo-wide audit). Apply to all new/edited controls; migrate existing ones opportunistically._

### Component / template structure

- Extract a `{Name}Templates` base class (extending `JigBase` / `ValueControlBase`) **only for controls that expose template or `contentChild` projection inputs**. The component then `extends {Name}Templates` so template wiring stays out of the component class. Reference: `dialog` → `DialogTemplates`.
- Controls with **no** template inputs stay flat: component extends the base directly and calls `injectThemeTemplate` inline. Do **not** create empty template base classes.
- Host state is exposed as `data-*` attributes (`data-open`, `data-position`, `data-jig-motion`), never as host classes; theme classes from `ptClass` / `theme.class()` are not host state.

### Naming

- Control folder name and `jig-` element selector are kebab-case and identical: folder `x-y` ⇒ selector `jig-x-y`.
- The "input" family is **modifier-first**: `number-input`, `mask-input`. The bare `input` directive keeps its name. **Exception:** `input-field` stays input-first (`JigInputField`, `jig-input-field`) — it composes/projects other controls rather than being a variant of `input`, so the family rule does not apply to it.
- Attribute directives applied to native elements (`jigButton`, `jigInput`) intentionally keep camelCase attribute selectors — this is **not** a violation.
- Every control ships all anatomy parts (see below), including a theme template, docs page, and demos.

### Input / output properties

- **Icon** inputs use an `icon` **prefix**: `iconClose`, `iconFilter`, `iconDropdown` — never `closeIcon` / `filterIcon`.
- **Boolean** inputs always use the transform: `input(false, { transform: booleanAttribute })`. Tri-state booleans where unset means "inherit" use `optionalBooleanAttribute` from `@awdlab/jig/utils-ng`.
- **Directive** inputs expose a public alias `jig{Directive}{Prop}`. The alias is either **exactly** the selector, or the selector + `PascalCase(propertyName)` — so the alias suffix must equal the property name. Pick the property name so the alias reads well (e.g. property `container` → alias `jigScrollAmountContainer`, not property `scrollContainer` which would force `jigScrollAmountScrollContainer`). Reference: `tooltip` — property `size` aliased to `jigTooltipSize`.
  - Add an `@alias jig{Directive}{Prop}` TSDoc tag to every aliased input — the API docs and the MCP pack list inputs by that name.
  - **Exception:** directives on native elements (`input`, `number-input`) mirror the native attribute names without a prefix (`id`, `min`, `max`, `step`).
- **Template** inputs use a `template` **prefix**: `templateHeader`, `templateIndicator` — never `headerTemplate`. **Exception:** inputs for the main projected content may be named `content` (`lazyContent` for deferred content).
- **Outputs** follow the first rule that applies:
  - `*Change` — a piece of state moved, paired with a `model()` where it can be written back (`openChange`, `stateChange`).
  - Past participle — something happened and is done, subject first (`closed`, `itemClicked`, `fileRemoved`, `uploadRequested`).
  - Present participle — the "before" half of a bracketed pair (`closing` before `closed`). Never a bare verb (`upload`) or bare noun (`value`).

### TSDoc (reference: `select`)

- Every `input()` / `model()` / `output()` gets a snappy 1–2 sentence TSDoc.
- Use `@default <value>` **unquoted** (e.g. `@default false`) for non-obvious defaults.
- Use `{@link other}` to cross-reference interacting inputs; note incompatibilities inline. Complex inputs get an extra sentence or example.

### Comments

- **One sentence, one line.** A comment that needs a paragraph means the code needs a better name or a smaller function — fix that instead.
- Only comment genuinely unintuitive logic. Self-explanatory code gets no comment at all.
- State what the code does **now**. No decision logs, no history (`previously`, `pre-existing`, `changed to`), no references to effect-registration order, task numbers or review findings.
- The reasoning behind a change belongs in the commit message and the PR description, not in the source.
- Trim every comment you touch to a single line, or delete it.
- The one exception is TSDoc on public API (see above): 1–2 sentences.

## Control Anatomy

When creating or modifying a control, be aware that each control spans these parts:

| Part           | Location                                        | Key function                                                                            |
| -------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| Control source | `packages/controls/src/{name}/`                 | Component `.ts`, `.html` template, `index.ts` barrel, `exports` entry in `package.json` |
| Theme template | `packages/themes/src/templates/{name}/index.ts` | `createControlTemplate({ scope, classNames })`                                          |
| Base theme     | `packages/themes/src/base/{name}/index.ts`      | `createThemePart()` — minimal/structural styling                                        |
| Nova theme     | `packages/themes/src/nova/{name}/index.ts`      | `createThemePart()` — full themed styling (colors, dark mode, responsive)               |
| Shade theme    | `packages/themes/src/shade/{name}/index.ts`     | `createThemePart()` — flat, low-chrome styling                                          |
| Material theme | `packages/themes/src/material/{name}/index.ts`  | `createThemePart()` — Material-flavoured styling                                        |
| Test harness   | `packages/playwright/src/components/{name}.ts`  | `Jig{Name}Harness` + export from `components/index.ts`                                  |
| Test registry  | `apps/test-wrapper/src/app/imports.ts`          | `{name}: Jig{Name}` (static import) — enables `imports: ['{name}']`                     |
| Tests          | `tests/components/{name}.test.ts`               | Playwright + screenshot snapshots in `tests/snapshots/`                                 |
| Docs page      | `apps/docs/src/app/docs/components/{name}/`     | `page.ts`, `index.md`, `api.md`, `a11y.md`, `playground.ts`                             |
| Demos          | `apps/docs/src/app/demos/{name}/`               | Scenario-based standalone Angular components                                            |

Directive docs pages (autofocus, defer, drag, errors, label, movable, resizable, roving-group, scroll-amount, scroll-shadow) have no `playground.ts`.

Demos are named `jig-demo-{folder}-{file}` / `Demo_{Folder}_{File}` (the docs derive the source path from the class name); helper components are `Demo_{Folder}_{File}_{Part}`. Demos not tied to one control live in `demos/_shared/{folder}/`.

Controls whose API may still change drastically are marked beta with `beta: true` on their docs page (`JigDocsPage`) or sidebar group (`JigDocsGroup`); the docs then show a Beta tag and notice.

Controls that need setup beyond `@awdlab/jig` (theme parts added with `theme.with(...)`, optional peers) are marked `addon: { peer? }` on their `JigDocsPage`; the docs then show an Add-on tag and a notice linking to the `### Setup` section, which follows Basic Usage in `index.md`.

New controls must be registered in `exports` of `packages/controls/package.json` (the library builder's entry points), `packages/themes/src/templates/index.ts` (`ThemeTemplate`), each theme's `index.ts`, and `apps/docs/src/app/docs/components/index.ts` (`COMPONENT_GROUPS`).

`number-input` and `time-input` reuse `inputControlTemplate` (`ThemeTemplate.numberInput`, `ThemeTemplate.timeInput`), so they have no theme part of their own; `spin-buttons` is number-input's sub-part and is documented on the number-input page (Spin Buttons API tab), not on its own docs page.

The complex controls (planner, editor, chart) are controls in `packages/controls/src/{name}`, shipped as `@awdlab/jig/{name}`; their third-party libraries are optional peers of `@awdlab/jig`. Their theme template and parts sit in the regular theme folders (`templates/{name}`, `base/{name}`, `{theme}/{name}`), but the themes' `index.ts` leaves them out: each theme part file exports a list (`novaPlanner`, `shadeEditor`, …) that apps add with `theme.with(...)`, and the shared CSS builder lives in `base/{name}/theme-css.ts`. Their docs are regular component pages marked `addon` (see above), with a Theming tab as `theming.md` next to `index.md`; the MCP pack serves those tabs as `{name}-{tab}` concepts. A new one also needs its name in `PACKAGES` in `packages/mcp/scripts/build-pack.ts` and `COMPLEX_CONTROLS` in `tools/api-docs-gen.ts`.

`pnpm check:api` (CI, no build needed) enforces the naming rules above, the parts of every themed control, and that a test of the control mentions each input, model and output. `tools/public-api.txt` lists the whole public API, so every change of it shows up in the diff: refresh it with `pnpm check:api --update` and check that each changed line is intended. Fix what it reports instead of adding to its exceptions; `[untested]` marks known gaps, so remove such marks and never add one.

Before adding a helper, base class or option, search for an existing one: controls that are twins share a base (`FilterControlBase`, `NotificationControlBase`, `ValueControlBase`). Prefer the smallest change that solves the problem, and delete code that it makes unused.

Always check **all** parts when making changes to a control — a rename or new input affects templates, themes, tests, docs, and demos.

## Testing

- **Unit**: Vitest — `.spec.ts` files next to source (controls use Angular TestBed); `pnpm unit-test` runs the package specs, `pnpm test:tools` the `tools/` specs
- Controls specs run in headless Chromium (Vitest browser mode) — install it once with `pnpm --filter @awdlab/jig exec playwright install chromium-headless-shell`
- **Prerequisite**: the e2e tests need a Playwright browser server on `ws://127.0.0.1:3000` — start it with `pnpm playwright-docker`
- **Component/E2E**: Playwright — `tests/components/{name}.test.ts`, driven through the
  `apps/test-wrapper` app and the `@awdlab/jig-playwright` harnesses
- **Feature/E2E**: cross-cutting behaviour (forms, labels, pass-through, reduced motion …) lives in `tests/features/{name}.test.ts`
- `tests/features/icons.test.ts` and `templates.test.ts` are tables that cover every icon and template input; a new one only needs an entry there
- `tests/features/themes.test.ts` renders the controls in the shade and material themes, light and dark; add a new control to one of its galleries. All other tests use nova; `loadComponent(…, { search: '?theme=shade' })` switches
- A bug fix comes with the test that fails without it
- Harness indexed accessors are named `get{X}ByIndex(index)`; tests go through a harness rather than raw selectors
- E2E tests import `test` / `expect` from `tests/helper/test`, never from `@playwright/test`: all tests of a worker share one page, and `loadComponent` starts a new app in it without a page load
- The `page` fixture cleans up **after** each test (app, overlays, listeners, timers, observers, storage, styles, media, viewport, focus) and fails a test whose leftovers it cannot undo. Never clean up before a test. `tests/isolation.test.ts` covers this; extend it when the cleanup learns something new
- Tests that patch built-ins or need module state from scratch call `useNewDocument(page)` before `loadComponent`; init scripts, routes, `goto` and `page.clock` do so on their own. Files that mostly run at a fixed time set `test.use({ fakeClock: true })` to share a page with a replaced clock
- To reproduce a flaky test from CI, repeat it with `--repeat-each 60` and without a trace: tracing slows a test enough to hide races. To get a trace of a local failure, pass `--trace retain-on-failure`

## User Preferences

- E2E tests (Playwright) build and serve the test wrapper via `webServer` in `playwright.config.ts` — no need to manually start a server before running tests

<!-- Entries below are added automatically when the user gives general advice -->

- When previewing the docs app, you must click "Get Started" on the startpage before the sidebar navigation becomes available. This is always the case.

- Always run `pnpm format` over changed files after completing edits (oxfmt)

- The dev server does NOT recompile when a globally `@use`d SCSS partial (e.g. `src/styles/global.scss`) changes — the watcher misses it. To force a rebuild + reload, save the app's `styles.scss` entry (which `@use`s those partials). (Component-template/TS edits hot-reload normally; this caveat is specific to global SCSS partials.)

- Docs pages: no code block that repeats a `{{ demo }}` — demos show their own source. Keep only snippets that add something the demo lacks (setup, config, an API the demo doesn't use).

- PR descriptions: lead with a short summary readable in under a minute — the most important points at a glance. Add deeper detail below only if genuinely needed.

- Don't run the full Playwright suite (`pnpm test`) — it takes several minutes. Run the specific test files most likely to catch the change, and leave the full run to CI.

- Flaky tests are unacceptable: never just rerun CI. Reproduce the flake, fix its cause (also when the test is unrelated to the PR), and prove it with `--repeat-each 60`.

- Verify a build by its exit code, not by grepping its output: the Angular builder prints `X [ERROR] TS…` with ANSI codes in between, so patterns like `error TS` or `ERROR]` silently match nothing and a failing build reads as clean.

- Every PR needs a changeset, including docs-only ones — the `changeset-check` workflow fails without a `.changeset/*.md` file in the diff. For changes that publish nothing (docs app, tooling, CI), add an **empty** changeset: no package lines between the `---` fences, then the author/email/timestamp comments and a bold one-line summary, ending with "No published package changes."

- A changeset that bumps `@awdlab/jig-themes` or `@awdlab/jig-custom-types` must also bump `@awdlab/jig` (CI checks it with `tools/check-changesets.ts`); consumers only get theme releases through a jig release.

- Built-in themes are opinionated: answer requests for theme knobs (palette lightness, gutters, spacing) with CSS, token overrides or a custom theme built on `base` (docs), not new theme options or control inputs. Input-field `on`/`over` labels overhanging the field box is intended — the label does not count towards layout gaps.

- In a cloud session with limited resources, don't run the tests (unit or e2e) — compiling, builds and screenshots are fine; the user runs the tests on their dev machine.

## Imported Claude Cowork project instructions
