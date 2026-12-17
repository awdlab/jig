`@awdlab/jig/planner` is a day, week, month, year and agenda planner for Angular, built on
jig. It shows events and tasks from one or more calendars, and lets people drag,
resize and create items with the mouse, touch or the keyboard.

It covers private planning, shared family calendars and work scheduling. It does
this by staying small: the planner lays out the items it is given and reports
what the user does with them. **It never changes your data.** Your app or a
feature decides what happens next.

{{ demo: Demo_Planner_Basic }}

### Installation

The planner ships with `@awdlab/jig` as `@awdlab/jig/planner`; its styles come from
`@awdlab/jig/themes/<theme>/planner`.

All dates are [Temporal](https://tc39.es/proposal-temporal/docs/) values:
`Temporal.PlainDate` for all-day items and `Temporal.ZonedDateTime` for timed
ones. Browsers without native Temporal need the polyfill, loaded once before
the app starts:

```bash
pnpm add temporal-polyfill
```

```ts
// main.ts
import 'temporal-polyfill/global';
```

With server-side rendering, add the same import at the top of `server.ts`:
Angular's `polyfills` option in `angular.json` only reaches the browser bundle.

### Setup

The planner styles are not part of a theme's main import, so apps without a planner
don't load them. Add them to your theme with `with`; each built-in theme has its
own list, `novaPlanner`, `shadePlanner` or `materialPlanner`:

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaPlanner } from '@awdlab/jig/themes/nova/planner';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaPlanner) } })],
};
```

### Usage

Import `JigPlanner`, and `JigPlannerHeader` if you want the built-in navigation.
The planner fills its host, so give the host a height.

```ts
import { JigPlanner, JigPlannerHeader, type PlannerItem } from '@awdlab/jig/planner';

@Component({
  imports: [JigPlanner, JigPlannerHeader],
  template: `
    <jig-planner-header [planner]="planner" />
    <jig-planner #planner style="height: 600px" [items]="items" [calendars]="calendars" />
  `,
})
export class MyPlanner {
  calendars = [{ id: 'work', name: 'Work', color: 'primary' }];
  items: PlannerItem[] = [
    {
      id: '1',
      type: 'event',
      calendarId: 'work',
      title: 'Standup',
      start: Temporal.ZonedDateTime.from('2026-12-14T09:00[Europe/Berlin]'),
      end: Temporal.ZonedDateTime.from('2026-12-14T09:15[Europe/Berlin]'),
    },
  ];
}
```

### Concepts

- **Items** are plain objects with an `id`, a `type` and a `calendarId`. The
  built-in types are `event` and `task`; you can add your own, see
  [Item Types](/complex-controls/planner-item-types).
- **Calendars** group items and give them a colour. Hidden calendars keep their
  items out of every view. The `columns` layout gives each calendar its own
  column, for side-by-side schedules.
- **Edits are proposals.** Dragging, resizing and selecting emit `itemMoved`,
  `itemResized` and `rangeSelected`; you apply them. See
  [Editing](/complex-controls/planner-editing).
- **Features** extend the planner without changing it: recurring items, working
  hours, permissions. See [Features](/complex-controls/planner-features).
