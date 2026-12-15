Dates and times are formatted with `Intl` in the planner's `locale`, which
defaults to the active jig language. Week starts, hidden days and the time zone
are inputs: `firstDayOfWeek`, `hiddenDays` and `timeZone`.

The planner's own strings ("All day", "+3 more", "Today" and its accessible
announcements) come in English and German. Add a language or change single
strings with `providePlannerTranslations`; missing keys fall back to English.

```ts
providers: [
  providePlannerTranslations({
    fr: { allDay: 'Toute la journée', today: "Aujourd'hui", more: '+{count} de plus' },
  }),
];
```

{{ demo: Demo_Planner_I18n }}

### Time zones

Timed items are `ZonedDateTime` values and are shown in the planner's
`timeZone`, which defaults to the browser's. An item in another time zone is
converted for display; edits are emitted in the planner's time zone. Days that
change to or from daylight saving time keep their wall-clock hours.
