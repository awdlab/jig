---
title: Confirm / edit dialog flow
summary: A declarative dialog opened from a button, with confirm and cancel actions.
controls: dialog, button, input-field, input, snackbar, toast
---

# Confirm / edit dialog flow

`jig-dialog` is declarative: drive it from an `open` signal via `[(open)]`, not a
service call. Open it from a trigger, edit inside, confirm/cancel to close, then
surface the outcome with `jig-snackbar` or `jig-toast`.

## Shape

- Keep dialog visibility in a `signal(false)` bound with `[(open)]`.
- Put form controls inside the dialog (wrapped in `jig-input-field`).
- Confirm action validates, applies, closes (`open.set(false)`), and notifies.
- Cancel just closes.

## Skeleton

```html
<button jigButton (click)="open.set(true)">Edit</button>

<jig-dialog [(open)]="open" [modal]="true">
  <jig-input-field label="Title">
    <input jigInput [(value)]="draft" />
  </jig-input-field>

  <button jigButton (click)="open.set(false)">Cancel</button>
  <button jigButton (click)="confirm()">Save</button>
</jig-dialog>
```

```ts
readonly open = signal(false);
readonly draft = signal('');

confirm() {
  this.apply(this.draft());
  this.open.set(false);
  this.snackbar.show('Saved');   // verify snackbar/toast API with get_control
}
```

## Notes

- For destructive confirms, keep the dialog minimal (message + Confirm/Cancel).
- Dialogs go fullscreen on phones (`fullscreen` defaults to `'auto'`); with
  `closeButton=false` the footer buttons are then the only way to close it.
- Verify the dialog's header/footer projection and `iconClose` input with
  `get_control`.
