The Recurrence Input edits a repeating date: "every 2 weeks on Monday, ending
after 10 times". Its value is a `RecurrenceRule | null` two-way `[(value)]`
model. Wrap `jig-recurrence-input` in a `jig-input-field` for a field with a
popover, or set `inline` to render the panel directly.

### Temporal

Dates are [`Temporal`](https://tc39.es/proposal-temporal/docs/) objects
(`PlainDate`, or `ZonedDateTime` for timed rules). For targets without native
Temporal, load a polyfill once, before anything else in your entry point:

```ts
import 'temporal-polyfill/global';
```

### Value model

- `start` is always present; `null` means no value is set.
- A rule without `freq` does not repeat: it is a single date.
- `interval`, `byDay`, `monthly`, `end` and `weekStart` require `freq`.
- `timed` makes a rule created from `null` start with a time; once a value
  exists, the type of its `start` wins.

### Basic Usage

{{ demo: Demo_RecurrenceInput_Base }}

### Inline

{{ demo: Demo_RecurrenceInput_Inline }}

### Restricting choices

`frequencies` and `endModes` limit the units and series ends on offer;
`monthlyModes` does the same for monthly variants. A single entry hides its
picker and seeds new rules with it.

{{ demo: Demo_RecurrenceInput_Restricted }}

### Inside an event form

When the form owns the start date, set `hideStart` and write `value.start` from
your own control, here a calendar sharing the signal.

{{ demo: Demo_RecurrenceInput_EventForm }}

### RRULE helpers

The helpers are exported from `@awdlab/jig/recurrence-input` and work without
the component.

`toRRule(rule)` serializes a rule to an iCalendar string (DTSTART and RRULE):

```ts
toRRule({ start: Temporal.PlainDate.from('2026-01-05'), freq: 'weekly', byDay: ['mo'] });
```

`parseRRule(text, { start?, resolveTimeZone? })` reads one back. It never alters
an imported rule: anything it cannot represent comes back as
`{ ok: false, unsupported }`, listing the offending parts.

```ts
const result = parseRRule('RRULE:FREQ=DAILY;BYSETPOS=1');
if (result.ok) value.set(result.rule);
else console.warn(result.unsupported);
```

`expandRecurrence(rule, { from, to }, limit?)` lists the occurrences in a
half-open range:

```ts
expandRecurrence(rule, { from, to }, 5);
```

`describeRecurrence(rule, translate)` builds the human summary the trigger shows.

{{ demo: Demo_RecurrenceInput_Rrule }}
