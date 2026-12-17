<div align="center">

<img src="apps/docs/public/img/logo.png?v=3" alt="@awdlab/jig" width="132" />

# @awdlab/jig

**A signal-based component library for Angular 22+**

60+ accessible, themeable, tree-shakeable controls — built the way Angular is heading:
signals everywhere, zoneless, standalone. No `NgModule`s, no `@Input()`/`@Output()`
decorators, no `ControlValueAccessor` boilerplate.

[![npm](https://img.shields.io/npm/v/@awdlab/jig?color=%2300d26a&style=for-the-badge)](https://www.npmjs.com/package/@awdlab/jig)
[![CI](https://img.shields.io/github/actions/workflow/status/awdlab/jig/build.yml?branch=main&style=for-the-badge)](https://github.com/awdlab/jig/actions/workflows/build.yml)
[![Angular](https://img.shields.io/badge/Angular-22%2B-%23dd0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev)
[![License](https://img.shields.io/badge/License-MIT-%235c44e4?style=for-the-badge)](LICENSE)

### [📚 &nbsp;Everything is on **jig.awdlab.dev** — live demos for every control](https://jig.awdlab.dev)

[![Get Started](https://img.shields.io/badge/Get%20Started-e90464?style=for-the-badge&logoColor=white)](https://jig.awdlab.dev/guides/introduction)
[![Browse 60+ Components](https://img.shields.io/badge/Browse%2060%2B%20Components-f736e3?style=for-the-badge)](https://jig.awdlab.dev/components)
[![Theming](https://img.shields.io/badge/Theming-8514f5?style=for-the-badge)](https://jig.awdlab.dev/guides/overview)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-5c44e4?style=for-the-badge)](https://jig.awdlab.dev/#demo)

<a href="https://jig.awdlab.dev/#component-gallery">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/components-dark.png" />
    <img src=".github/assets/components-light.png" alt="Button, switch, slider, select, chip, tag, avatar, progress, tooltip, checkbox, tabs and input" width="880" />
  </picture>
</a>

<sub>Twelve of them. <a href="https://jig.awdlab.dev/components">All 60+ are interactive on the site.</a></sub>

</div>

> **Beta.** Published under the `next` dist-tag. The API is close to stable, but inputs
> may still be renamed between pre-releases — every change ships with a changelog entry.
> Feedback and bug reports are very welcome.

## Why

- **60+ controls** — inputs, actions, overlays, data display (incl. a full-featured
  table), layout, feedback, and navigation.
- **Headless behavior, swappable skin.** Controls ship **zero component CSS**. Behavior,
  accessibility, and named style scopes live in the control; all styling lives in a
  separate **theme** that the engine injects into `<head>` at runtime — no stylesheet to
  import, no Tailwind required.
- **Accessible by default.** WAI-ARIA roles, keyboard interaction, and focus management
  are built in.
- **Three theme presets** — `nova` (fully themed, dark-mode aware), `shade` (a
  shadcn-style theme), and `material` (Material Design 3) — plus a token-driven engine for
  authoring your own.
- **Tree-shakeable.** Every control has its own import subpath; you bundle only what you
  use.

## One app, both schemes

<div align="center">
  <a href="https://jig.awdlab.dev/#demo">
    <img src=".github/assets/chat-light.png" alt="A team chat app built from @awdlab/jig, light scheme" width="49%" />
    <img src=".github/assets/chat-dark.png" alt="The same app in the dark scheme" width="49%" />
  </a>
</div>

The same chat app, same markup — list box, avatars, badges, progress, switch, tooltip,
input, buttons. Dark mode is a theme concern, not a per-control one: no `dark:` variants in
your templates, no per-control branching.
[**Drive it yourself →**](https://jig.awdlab.dev/#demo)

## Install

Controls and themes are installed together — the controls hold behavior, the themes hold
styling:

```bash
pnpm add @awdlab/jig
```

See the [Installation guide](https://jig.awdlab.dev/guides/installation) for the full installation
instructions including peer dependencies.

## Quick start

Register the provider with a theme preset (the preset is a `Theme` object, not a string):

```ts
import { ApplicationConfig } from '@angular/core';
import { provideJigControls, withAutoColorScheme } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { nova } from '@awdlab/jig/themes/nova';

export const appConfig: ApplicationConfig = {
  providers: [
    provideJigControls(
      { theme: { preset: nova } },
      withDefaultIcons(), // opt-in built-in Tabler icon set
      withAutoColorScheme() // opt-in automatic light/dark mode
    ),
  ],
};
```

Then import a control from its subpath and use it — some are elements, some are attribute
directives on native elements:

```ts
import { Component } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';

@Component({
  selector: 'app-example',
  imports: [JigButton],
  template: `<button jigButton kind="primary">Save</button>`,
})
export class ExampleComponent {}
```

[![Full setup guide](https://img.shields.io/badge/Full%20setup%20guide-jig.awdlab.dev-e90464?style=for-the-badge)](https://jig.awdlab.dev/guides/introduction)

## Documentation

Configuration, forms, theming, styling, accessibility, SSR, testing and migration guides
all live on the site, next to a runnable example and a props table for every control —
always matching the released version.

[![Read the docs](https://img.shields.io/badge/Read%20the%20docs-jig.awdlab.dev-8514f5?style=for-the-badge)](https://jig.awdlab.dev/guides/introduction)

## Requirements

| Requirement       | Version                                      |
| ----------------- | -------------------------------------------- |
| Angular           | 22.2+                                        |
| TypeScript        | 6.0+                                         |
| Node (build only) | 22+                                          |
| Browsers          | Chrome/Edge 120+, Firefox 129+, Safari 17.5+ |

The browser floors come from the platform features the controls use directly — the popover
API, `@starting-style`, cascade layers and CSS nesting. See
[Browser Support](https://jig.awdlab.dev/guides/browser-support) for the full matrix.

## Packages

| Package                                             | Description                                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [`@awdlab/jig`](packages/controls)                  | The controls, the planner, editor and chart, and the themes (`@awdlab/jig/themes/*`). |
| [`@awdlab/jig-themes`](packages/themes)             | Framework-free theme engine and presets; installed with `@awdlab/jig`.                |
| [`@awdlab/jig-custom-types`](packages/custom-types) | Shared TypeScript type contracts; installed with `@awdlab/jig`.                       |
| [`@awdlab/jig-mcp`](packages/mcp)                   | MCP server exposing the docs/API to AI coding agents.                                 |
| [`@awdlab/jig-playwright`](packages/playwright)     | Playwright testing harness with page-object helpers.                                  |

<div align="center">

### Ten minutes on the site beats ten minutes in this README

<a href="https://jig.awdlab.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/site-hero-dark.jpg" />
    <img src=".github/assets/site-hero-light.jpg" alt="jig.awdlab.dev" width="880" />
  </picture>
</a>

[![Open jig.awdlab.dev](https://img.shields.io/badge/Open-jig.awdlab.dev-8514f5?style=for-the-badge)](https://jig.awdlab.dev)

</div>

## Contributing

Issues and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers the repo
layout, the eight parts a control spans, and the conventions we enforce.

- 🐛 [Report a bug](https://github.com/awdlab/jig/issues/new?template=bug_report.yml)
- 💡 [Request a feature](https://github.com/awdlab/jig/issues/new?template=feature_request.yml)
- 🔒 [Security policy](SECURITY.md) — please report vulnerabilities privately
- 🤝 [Code of Conduct](CODE_OF_CONDUCT.md)

## License

[MIT](LICENSE) © awdlab
