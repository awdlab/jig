The Recurrence Input edits a repeating date: "every 2 weeks on Monday, ending
after 10 times". Its value is a `RecurrenceRule | null` two-way `[(value)]`
model. By default it renders a field that opens a popover; wrap that field in a
`jig-input-field` for a label. Set `inline` to render the panel directly, and name it
with `label` or `labelledBy` instead of a `jig-input-field`.

### Temporal

Dates are [`Temporal`](https://tc39.es/proposal-temporal/docs/) objects
(`PlainDate`, or `ZonedDateTime` for timed rules). For targets without native
Temporal, load a polyfill once, before anything else in your entry point:

```ts
import 'temporal-polyfill/global';
```

With native Temporal (no polyfill), add `"esnext.temporal"` to the `lib` option of your tsconfig.

### Value model

- `start` is always present; `null` means no value is set.
- A rule without `freq` does not repeat: it is a single date.
- `interval`, `byDay`, `pattern`, `month`, `end` and `weekStart` require `freq`; `pattern` needs
  monthly or yearly, `month` needs yearly.
- `timed` makes a rule created from `null` start with a time; once a value
  exists, the type of its `start` wins.
- Monthly and yearly rules pick a day with `pattern`: `{ byMonthDay: 15 }` (`-1` is the
  last day; a month without that day is skipped) or `{ nth: 2, day: 'su' }` (`nth` is 1 to 4 or `-1`;
  `day` is a weekday, `'weekday'` or `'weekendDay'`). Yearly rules also set `month` (1 to 12);
  the validator rejects a yearly day that never exists in its month, such as February 30.

### Snapping the start

When the picked pattern does not match `start`, the start moves forward to the first match,
measured from the start the user last typed. A pattern the user hasn't edited follows a new
start instead of snapping. A host change of only `start`, compared with the last value the
control emitted or received, is treated like editing the start. Any other new value, such as
an imported rule, is never touched.

Editing the start also replaces an `until` before the new start with the new start plus one month;
the old date does not come back when the start moves back.

Set `[followStart]="false"` to show a host change of only `start` as it is, for example when stored
rules are reloaded. `valueChange` then fires only for changes made in the panel:

```html
<jig-recurrence-input
  [value]="rule()"
  (valueChange)="save($event)"
  hideStart
  [followStart]="false"
/>
```

### Basic Usage

{{ demo: Demo_RecurrenceInput_Base }}

### Inline

The panel needs about 360px of width.

{{ demo: Demo_RecurrenceInput_Inline }}

### Monthly and yearly patterns

{{ demo: Demo_RecurrenceInput_Patterns }}

### Date format and locale

`format` sets the format of the start and "until" fields and takes the same tokens as `jig-calendar`.
Include the time (`HH:mm`) when the rules are timed. `locale` is a BCP 47 tag for the dates, times
and month and weekday names in the summary, the selects and the preview. The tag can carry a clock:
`en-GB-u-hc-h12` lists the next dates in 12-hour time. The other words stay in the active jig
language, so pick a locale of that language.

```html
<jig-recurrence-input format="dd.MM.yyyy HH:mm" locale="en-GB-u-hc-h12" [(value)]="rule" />
```

The preview adds the year as soon as one of the listed dates is not in the current year.

### Restricting choices

`frequencies` limits the units in the unit select, which always also offers
"Does not repeat". `endModes` and `patternModes` limit the series ends and
pattern variants (a day of the month, or the nth day kind); a single entry hides the radio picker and seeds new rules with
it (the count or until field stays editable).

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
// DTSTART;VALUE=DATE:20260105
// RRULE:FREQ=WEEKLY;BYDAY=MO
```

Besides the basic forms, `toRRule` and `parseRRule` handle `BYSETPOS` with a
weekday or weekend-day set, `BYMONTHDAY=-1` and `BYMONTH`.

`parseRRule(text, { start?, resolveTimeZone? })` reads one back. It never alters
an imported rule: anything it cannot represent comes back as
`{ ok: false, unsupported }`, listing the offending parts.

```ts
const result = parseRRule('DTSTART;VALUE=DATE:20260105\nRRULE:FREQ=DAILY;BYSETPOS=1');
if (result.ok) value.set(result.rule);
else console.warn(result.unsupported);
```

`expandRecurrence(rule, { from, to }, limit?)` lists the occurrences in a
half-open range:

```ts
expandRecurrence(rule, { from, to }, 5);
```

`describeRecurrence(rule, translate, locale)` builds the human summary the
trigger shows. `translate(key, params?)` receives flat underscore-joined keys
below `recurrenceInput` (`every_weekly`, `everyN_daily` with `{ n }`, `count_one` / `count_other` with `{ count }`), not the
nested i18n tree; `locale` formats dates and weekday names.

{{ demo: Demo_RecurrenceInput_Rrule }}
