The Dialog wraps the native HTML `<dialog>` element, so it inherits the
platform's top-layer rendering, focus handling, and Escape behaviour rather than
reimplementing them. Content can be an eager template, a lazily-loaded one, a
plain string, or a whole component, and the dialog can be opened declaratively
via `[(open)]` or imperatively via `show()` / `hide()` / `toggle()`.

### Modal vs. non-modal

The `modal` input decides which native mode is used. When `modal` is `true` the
dialog opens with `showModal()`: it renders a backdrop and makes the rest of the
page inert. When `false` (the default) it opens as a Popover (`showPopover()`) —
still in the top layer, but non-modal, so the page behind stays interactive.

Either way the browser picks the element that gets the initial focus. To choose it
yourself, put the native `autofocus` attribute on an element inside the dialog. The
dialog's own `autofocus` input (default `false`) focuses the `<dialog>` instead, even
over such an element; Chromium ignores it for modal dialogs.

### Basic Usage

Bind `[(open)]` to your own signal and react to its changes, or call the
component's methods. `title` populates the default header; `size` accepts any CSS
length for `width`/`height` and their `min`/`max` variants.

{{ demo: Demo_Dialog_Base }}

### Closing behaviour

`closeBy` controls how the _user_ can dismiss the dialog:

- `'any'` (default) — click the backdrop / outside, or press Escape.
- `'escape'` — Escape only.
- `'none'` — no user dismissal; close it programmatically by setting `open` to
  `false`.

Regardless of `closeBy`, the `closed` output fires only once the close animation
has fully finished.

### Asking before closing

Set `beforeClose` to a function to protect what the user typed. The dialog calls it for
Escape, the close button and a click outside. Return `false` to keep the dialog open, or a
promise to decide later, for example after a "Discard changes?" question. Until the promise
resolves, the dialog stays open and ignores further attempts to close it.

Closing from your code, by setting `open` to `false` or calling `hide()`, does not ask. That
includes your own footer buttons. A dialog with `beforeClose` always opens as a modal, even
when `modal` is `false`, because the browser closes a non-modal one without asking. In rare
cases the browser forces a modal to close as well, such as with a repeated back gesture on
Android.

{{ demo: Demo_Dialog_BeforeClose }}

### Buttons

Pass `footerButtons` an array of action-button configs to render a footer action
row. Each config carries a `value`; clicking a button emits that value through
`buttonClicked` — it does not close the dialog on its own, so react to the event
(e.g. set `open` to `false`). This is the building block the prompt dialogs below
use to report which button resolved them.

Set `autofocus: true` on the config of the button that should get the focus when the
dialog opens. For a question that needs an answer, also set `role="alertdialog"` and
point `describedBy` at the id of its text, so screen readers read the question and not
only the title and the focused button:

```html
<jig-dialog
  title="Discard changes?"
  modal
  role="alertdialog"
  describedBy="discard-text"
  [footerButtons]="[
    { label: 'Discard', value: true },
    { label: 'Keep editing', value: false, autofocus: true },
  ]"
>
  <p id="discard-text">What you entered is not saved.</p>
</jig-dialog>
```

{{ demo: Demo_Dialog_Buttons }}

### Movable & resizable

Set `movable` to let the user drag the dialog by its header, and `resizable` to
add a resize affordance. Both are off by default and can be combined.

{{ demo: Demo_Dialog_Movable }}

### Fullscreen on phones

`fullscreen` defaults to `'auto'`: on a compact viewport (narrower or shorter
than 600px) the dialog fills the screen, slides up from the bottom, and opens as
a modal even when `modal` is `false`. Set it to `true` to always go fullscreen,
or `false` to keep the floating dialog everywhere. While fullscreen, `size`,
`movable` and `resizable` are ignored.

If most dialogs in your app are short confirmations, change the default for all
of them and opt the large ones back in with `fullscreen="auto"`:

```ts
provideJigControls({ defaults: { dialog: { fullscreen: false } } });
```

A fullscreen dialog has no backdrop to tap, and phones have no Escape key. With
`closeButton` set to `false`, you must give the user a way out yourself — a
footer button, or a required action before confirming. The dialog does not add
one for you, so you can force an explicit choice when that is what you want.

{{ demo: Demo_Dialog_Fullscreen }}

### Lazy Loading

For template content, set `lazy` so the content is only instantiated the first
time the dialog opens — useful when the body is expensive or has side effects on
init. Add `cache` to keep the content alive between opens after that first load
instead of recreating it each time.

{{ demo: Demo_Dialog_Lazy }}

### Creating Dialogs Programmatically

`createDialog(injector, config)` spins up a dialog imperatively — handy for
confirmations and one-off dialogs you don't want to declare in a template. The
config mirrors the component inputs (`title`, `describedBy`, `role`, `size`, `modal`, `closeBy`, `beforeClose`,
`footerButtons`, `content`, `movable`, `resizable`, `fullscreen`), and `content` may be a
string, a `TemplateRef`, or a component type. The returned handle's `close()` removes
the dialog and returns the focus to the element that had it before.

{{ demo: Demo_Dialog_CreateDialog }}

### Prompt Dialog

A prompt dialog collects a value and resolves with it. Write the body as a
component extending `PromptDialogBase`, handle the footer button in
`onDialogButtonClicked`, and call `fulfilPrompt(value)` to resolve (or
`fulfilPrompt()` with no argument to resolve as cancelled). Created via
`createDialog`, it returns a `result` promise carrying both the produced value
and the button that triggered it, so the caller can tell confirm from cancel.

{{ demo: Demo_Dialog_Prompt }}

### Custom header, footer & content

Beyond `title` and `footerButtons`, every region is overridable. Project an
`<ng-template #header>`, `#footer`, or `#content` inside `jig-dialog`, or bind
the `templateHeader` / `templateFooter` / `content` inputs. The header template
receives `headerId` and `title` in its context so custom headers stay wired to
the dialog's accessible name.
