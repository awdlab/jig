import { booleanAttribute, computed, Directive, input, model, output } from '@angular/core';
import { generateElementId } from '@awdlab/jig/utils-ng';

import { JigBase } from './base';
import { injectNgControlRequired, injectNgControlValidators } from './required-state';

import type { FormValueControl } from '@angular/forms/signals';
import type { ControlName } from '@awdlab/jig-themes/templates';

/**
 * When a control surfaces its invalid styling (border / `aria-invalid`):
 * - `touched` — after the user has blurred the control (default).
 * - `dirty` — once the value has changed.
 * - `immediate` — as soon as it is invalid (e.g. explicit `[invalid]`).
 * - `never` — never style invalid.
 */
export type JigInvalidTrigger = 'touched' | 'dirty' | 'immediate' | 'never';

/**
 * Gates a raw invalid flag by a {@link JigInvalidTrigger} against the given
 * interaction state. Shared by {@link ValueControlBase} and `JigInput`.
 */
export function resolveInvalidState(
  invalid: boolean,
  trigger: JigInvalidTrigger,
  touched: boolean,
  dirty: boolean
): boolean {
  if (!invalid) {
    return false;
  }
  switch (trigger) {
    case 'immediate':
      return true;
    case 'never':
      return false;
    case 'dirty':
      return dirty;
    case 'touched':
    default:
      return touched;
  }
}

@Directive()
export abstract class ValueControlBase<C extends ControlName, T>
  extends JigBase<C>
  implements FormValueControl<T>
{
  /**
   * The label for the control.
   */
  public readonly label = input<string | null>(null);
  /**
   * Sets the `aria-labelledby` attribute on the control.
   * @default null
   */
  public readonly labelledBy = input<string | null>(null);
  /**
   * The ID for the control
   * @default generateElementId()
   */
  public readonly inputId = input<string>(generateElementId());
  /**
   * The raw invalid flag. Any bound form (`[formField]`, `[formControl]`,
   * `formControlName`, `ngModel`) writes it in from the control's validity, so
   * forms never need to bind it; set it explicitly only for validity from
   * outside Angular forms. Whether it actually *shows* is gated by {@link invalidOn} — map
   * the theme's invalid part (and any `aria-invalid`) to {@link invalidState},
   * not this.
   * @default false
   */
  public readonly invalid = input(false, { transform: booleanAttribute });

  /**
   * When the control surfaces its invalid styling. The control owns this timing
   * (independent of `jigErrors`, which governs only the error *message*).
   * @default touched
   */
  public readonly invalidOn = input<JigInvalidTrigger>('touched');

  /**
   * The invalid state the theme should render: {@link invalid} gated by
   * {@link invalidOn} against {@link touched} / {@link dirty}. Controls map their
   * theme `invalid` part (and any `aria-invalid`) to this.
   */
  public override readonly invalidState = computed(() =>
    resolveInvalidState(this.invalid(), this.invalidOn(), this.touched(), this.dirty())
  );
  /**
   * The value of the control.
   */
  public readonly value = model<T>(undefined as T);
  /**
   * Whether the control rejects interaction entirely: not focusable, not
   * submitted. See {@link readonly} for a non-editable control that stays
   * focusable.
   * @default false
   */
  public readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Whether the control shows its value but refuses edits. Unlike {@link disabled}
   * it stays focusable and is still submitted with a form.
   * @default false
   */
  public readonly readonly = input(false, { transform: booleanAttribute });

  /**
   * The raw required flag, written by Angular from a bound signal-forms field or
   * classic form control, and settable explicitly when no form is in play. Read
   * {@link requiredState}, which also covers a classic form bound through the
   * default value accessor.
   * @default false
   */
  public override readonly required = input(false, { transform: booleanAttribute });

  /**
   * Whether the control renders the clear button of a surrounding field itself,
   * for controls whose own trailing icon the button has to precede.
   */
  public readonly hostsClearButton: boolean = false;

  private readonly _ngControlRequired = injectNgControlRequired();

  constructor() {
    super();
    // Validator directives on a classic-forms host (`required`, `minlength`, …).
    injectNgControlValidators();
  }

  /**
   * Whether a value is required: {@link required} OR-ed with the required
   * validator of a bound reactive/template-driven form control.
   */
  public override readonly requiredState = computed(
    () => this.required() || this._ngControlRequired()
  );

  /**
   * The touched state. A bound signal-forms field writes it in via the
   * `FormUiControl` `touched` input; the control writes it out through
   * `markTouched` on blur.
   */
  public readonly touched = model(false);

  /**
   * Whether the value has been changed by the user. A bound signal-forms field
   * writes it in; set it explicitly only when no form is in play. Read by
   * {@link invalidOn}'s `dirty` trigger.
   * @default false
   */
  public readonly dirty = input(false, { transform: booleanAttribute });

  /**
   * Emits when focus leaves the control (the `FormUiControl` `touch` contract).
   * The `Field` directive listens to this to mark the bound field touched — it's
   * the only channel signal forms observes for blur, so plain `touched` writes
   * don't reach the field.
   */
  public readonly touch = output<void>();

  /**
   * Marks the control touched: flips {@link touched} for local / no-form
   * consumers (e.g. `jigErrors`) and emits {@link touch} so a bound signal-forms
   * field is marked touched too. Each control calls this from its own blur/close
   * logic — composite controls with an out-of-DOM overlay (select, calendar)
   * call it from their popover-aware blur, so opening the overlay isn't mistaken
   * for a blur.
   */
  protected markTouched(): void {
    this.touched.set(true);
    this.touch.emit();
  }
}
