Dates and times are formatted with `Intl` in the planner's `locale`, which
defaults to the active jig language. Week starts, hidden days and the time zone
are inputs: `firstDayOfWeek`, `hiddenDays` and `timeZone`.

The planner's own strings ("All day", "+3 more", "Today" and its accessible
announcements) follow the active jig language, like the built-in strings of the
controls. They are part of jig's built-in translations under the `planner` key,
in English and German; the planner page's i18n tab lists every key. A language
added through `customTranslations` includes them, as described in
[i18n](/guides/i18n).

`locale` only changes how dates and times are formatted, so the two can differ;
the demo below keeps them in step.

{{ demo: Demo_Planner_I18n }}

### Time zones

Timed items are `ZonedDateTime` values and are shown in the planner's
`timeZone`, which defaults to the browser's. An item in another time zone is
converted for display; edits are emitted in the planner's time zone. Days that
change to or from daylight saving time keep their wall-clock hours.
