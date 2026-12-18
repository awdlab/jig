The planner ships with `@awdlab/jig` as `@awdlab/jig/planner`. It needs no third-party
library, but its styles are not part of a theme's main import, and older browsers need a
Temporal polyfill.

### Temporal

Browsers without native [Temporal](https://tc39.es/proposal-temporal/docs/) need the
polyfill, loaded once before the app starts:

```bash
pnpm add temporal-polyfill
```

```ts
// main.ts
import 'temporal-polyfill/global';
```

With server-side rendering, add the same import at the top of `server.ts`: Angular's
`polyfills` option in `angular.json` only reaches the browser bundle.

### Theme parts

Apps without a planner don't load its styles. Add them to your theme with `with`; each
built-in theme has its own list, `novaPlanner`, `shadePlanner` or `materialPlanner`:

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaPlanner } from '@awdlab/jig/themes/nova/planner';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaPlanner) } })],
};
```

With several add-on controls, add them in one call: `nova.with(novaPlanner, novaEditor)`.

### Usage

Import `JigPlanner`, and `JigPlannerHeader` for the built-in navigation, from
`@awdlab/jig/planner`; the [Examples](/components/planner) show them in use.
