The Time Input (`<jig-time-input>`) edits a time of day. On desktop it is a
masked field; on touch devices it opens the platform's own time picker (the
Android dialog, the iOS wheels). Bind `[(value)]`; pair it with
`jig-input-field` for field chrome.

### Basic Usage

The value is a string, `'HH:mm'` in 24-hour form, or `null` until the field holds
a complete time. In the masked field, type a time or step each section with
**↑/↓**, like in [Mask Input](/components/mask-input).

{{ demo: Demo_TimeInput_Base }}

### Time formats

`value` never changes form: it is always `'HH:mm'`, or `'HH:mm:ss'` with
`showSeconds`, so app code is the same on every device. `format` is a mask
pattern (default `HH:mm`) and changes only what the masked field shows, such as
`hh:mm a` for a 12-hour clock. With `showSeconds` and a `format` without
seconds, the field adds them after the minutes.

{{ demo: Demo_TimeInput_Formats }}

### Native picker

`native` decides when the field is the platform's own `<input type="time">`:

- `auto` (default): on touch devices, the masked field elsewhere.
- `always`: on every device.
- `never`: always the masked field.

A native picker always shows the device's own format, 12-hour or 24-hour, and
pages cannot change that, so `format` has no effect there. An empty native
field shows the browser's placeholder (such as `--:--`), so a surrounding
`jig-input-field` keeps its label floated. With server-side rendering the
field renders masked on the server and switches to native after the first
render on a touch device, keeping the value and focus.

{{ demo: Demo_TimeInput_Native }}

### Min / max

`min` and `max` take `'HH:mm'` or `'HH:mm:ss'`. A time outside them is clamped
to the nearest bound, in both modes. A signal forms `min()` / `max()` rule
binds here automatically.

{{ demo: Demo_TimeInput_Bounds }}

### Validation

The time input is a form value control: bind it with `[formField]`, and
`required`, `disabled`, `readonly` and `invalid` come from the form.

{{ demo: Demo_TimeInput_Validation }}

### States

`readonly`, `disabled` and `invalid` work the same in both modes, and a
surrounding `jig-input-field` mirrors them.

{{ demo: Demo_TimeInput_States }}
