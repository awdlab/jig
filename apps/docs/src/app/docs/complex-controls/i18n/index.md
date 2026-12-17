Dates and times are formatted with `Intl` in the planner's `locale`, which
defaults to the active jig language. Week starts, hidden days and the time zone
are inputs: `firstDayOfWeek`, `hiddenDays` and `timeZone`.

The planner's own strings ("All day", "+3 more", "Today" and its accessible
announcements) follow the active jig language, like the built-in strings of the
controls. They live in jig's `I18n` service under the `planner` key, in English
and German; the planner page's i18n tab lists every key.

Add a language or change single strings through `translationNamespaces`.
Missing keys fall back to the language's built-in strings, then to English:

```ts
provideJigControls({
  theme: { preset: withPlanner(nova) },
  customTranslations: { fr: () => import('./i18n/fr').then(m => m.fr) },
  translationNamespaces: {
    planner: {
      fr: () => import('./i18n/planner-fr').then(m => m.plannerFr),
      de: async () => ({ more: '+{{ count }} mehr' }),
    },
  },
});
```

Type a full translation against `PlannerTranslations`. The strings can also be
read like any other jig string, for example `i18n.translations.planner_today()`.

`locale` only changes how dates and times are formatted, so the two can differ;
the demo below keeps them in step.

{{ demo: Demo_Planner_I18n }}

### Time zones

Timed items are `ZonedDateTime` values and are shown in the planner's
`timeZone`, which defaults to the browser's. An item in another time zone is
converted for display; edits are emitted in the planner's time zone. Days that
change to or from daylight saving time keep their wall-clock hours.
