<div align="center">

<img src="https://raw.githubusercontent.com/awdlab/jig/main/apps/docs/public/img/logo-mark.png" alt="" width="88" />

# @awdlab/jig-planner

**A themeable day, week, month, year and agenda planner for Angular, built on
[@awdlab/jig](https://www.npmjs.com/package/@awdlab/jig).**

[![Main package](https://img.shields.io/badge/Main%20package-%40awdlab%2Fjig-e90464?style=for-the-badge)](https://www.npmjs.com/package/@awdlab/jig)
[![Planner docs](https://img.shields.io/badge/Planner%20docs-jig.awdlab.dev-8514f5?style=for-the-badge)](https://jig.awdlab.dev/complex-controls/planner-overview)

</div>

The planner shows events and tasks from one or more calendars and lets people drag, resize and
create items with the mouse, touch or the keyboard. It lays out the items it is given and emits
what the user does: **it never changes your data.** Custom item types, templates and features
(`providePlanner(withWorkingHours(…))`) cover private planning, shared family calendars and work
scheduling.

Dates are [Temporal](https://tc39.es/proposal-temporal/docs/) values: `PlainDate` for all-day
items, `ZonedDateTime` for timed ones.

## Install

```bash
pnpm add @awdlab/jig @awdlab/jig-themes @awdlab/jig-planner @awdlab/jig-planner-themes
# Only for browsers without native Temporal:
pnpm add temporal-polyfill
```

Load the polyfill with `import 'temporal-polyfill/global';` at the top of `main.ts`, and of
`server.ts` when you use server-side rendering.

```ts
import { withPlanner } from '@awdlab/jig-planner-themes';
import { nova } from '@awdlab/jig-themes/nova';

provideJigControls({ theme: { preset: withPlanner(nova) } });
```

```html
<jig-planner-header [planner]="planner" />
<jig-planner #planner [items]="items()" [calendars]="calendars" (itemMoved)="save($event)" />
```

## Documentation

Views, item types, editing, features, theming and i18n:
**[jig.awdlab.dev/complex-controls/planner-overview](https://jig.awdlab.dev/complex-controls/planner-overview)**

## License

MIT © awdlab
