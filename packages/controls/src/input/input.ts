import { booleanAttribute, computed, Directive, effect, input, model, output } from '@angular/core';
import { domEventHandler } from '@awdlab/jig/api/ng';
import {
  injectNgControlRequired,
  injectNgControlStatus,
  injectNgControlValue,
  JigBase,
  type JigInvalidTrigger,
  provideSelf,
  resolveInvalidState,
} from '@awdlab/jig/base';
import { generateElementId } from '@awdlab/jig/utils-ng';
import { inputControlTemplate } from '@awdlab/jig-themes/templates/input';

/** Sentinel for "no control value adopted yet", distinct from any real value. */
const NOT_SEEN = Symbol('not-seen');

const NATIVE_PICKER_TYPES = new Set(['date', 'time', 'datetime-local', 'month', 'week']);

/**
 * @category control
 */
@Directive({
  selector: 'input[jigInput], textarea[jigInput]',
  providers: [provideSelf(JigInput)],
  exportAs: 'jigInput',
  host: {
    '[attr.id]': 'inputId()',
    '[attr.aria-invalid]': 'invalidState() ? "true" : null',
    // Declaring a `required` input takes the binding away from the native
    // element (Angular only falls back to the DOM property when no directive
    // claims it), so mirror it back to keep native constraint validation.
    '[required]': 'required()',
    // A validator-only required (reactive forms) sets no native attribute, so
    // this is what conveys it to assistive tech.
    '[attr.aria-required]': 'requiredState() ? "true" : null',
    // Host listeners run before a consumer's `(input)`, which may read the form.
    '(input)': 'readText()',
    '(change)': 'readText()',
  },
})
export class JigInput extends JigBase<'input'> {
  public override readonly isFieldControl = true;
  protected readonly theme = this.injectThemeTemplate(inputControlTemplate, {
    root: true,
    invalid: () => this.invalidState(),
    empty: () => this.empty(),
  });

  /** A native date or time field always shows the browser's own placeholder, so it is never empty. */
  public override readonly empty = computed(
    () => !this.value() && !NATIVE_PICKER_TYPES.has(this._input.type)
  );
  /**
   * The element's `id`, static or bound. Read {@link inputId}, which falls back to a generated id.
   * @default undefined
   */
  public readonly id = input<string>();
  private readonly _generatedId = generateElementId();
  /** The element's id under the name every jig control uses, for `jigFor` and input-field. */
  public readonly inputId = computed(() => this.id() ?? this._generatedId);
  /**
   * The raw invalid flag. A bound form (`[formField]`, `[formControl]`,
   * `formControlName`, `ngModel`) supplies its validity automatically, so forms
   * never need to bind it; set it explicitly only for validity from outside
   * Angular forms. Whether it *shows* is gated by {@link invalidOn} — read
   * {@link invalidState}.
   * @default false
   */
  public readonly invalid = input(false, { transform: booleanAttribute });

  /**
   * When the input surfaces its invalid styling.
   * @default touched
   */
  public readonly invalidOn = input<JigInvalidTrigger>('touched');

  /**
   * The raw required flag, written by Angular from a bound signal-forms field,
   * and set by the plain `required` attribute. Read {@link requiredState}, which
   * also covers a reactive/template-driven control's required validator.
   * @default false
   */
  public override readonly required = input(false, { transform: booleanAttribute });

  private readonly _ngControlRequired = injectNgControlRequired();

  /**
   * Whether a value is required: {@link required} OR-ed with the required
   * validator of a bound reactive/template-driven form control.
   */
  public override readonly requiredState = computed(
    () => this.required() || this._ngControlRequired()
  );

  /**
   * Touched state. A bound signal-forms field writes it in (`FormUiControl`
   * `touched` input); the input also sets it on blur, and reports blur out
   * through {@link touch}.
   */
  public readonly touched = model(false);

  /**
   * Validity of a bound form control. Classic forms drive this native element
   * through the default value accessor, so they never write {@link invalid} /
   * {@link touched} — read them from the control instead.
   */
  private readonly _ngControlStatus = injectNgControlStatus();

  /**
   * The invalid state the theme renders: {@link invalid} (or a bound form
   * control's validity) gated by {@link invalidOn}. (Without a form, dirty
   * tracking isn't wired for the bare directive, so the `dirty` trigger behaves
   * like `immediate` there.)
   */
  public override readonly invalidState = computed(() => {
    const form = this._ngControlStatus();
    return resolveInvalidState(
      this.invalid() || !!form?.invalid,
      this.invalidOn(),
      form?.touched ?? this.touched(),
      form?.dirty ?? true
    );
  });

  /**
   * The current value of the input, kept in sync with the native element in both directions.
   * @default ''
   */
  public readonly value = model<string | null>('');

  /**
   * Emits on blur so a bound signal-forms field is marked touched (the
   * `FormUiControl` `touch` contract) — enables `jigErrorsShowOn="touched"`.
   */
  public readonly touch = output<void>();

  private readonly _input = this.element.nativeElement as HTMLInputElement;

  /** The element text already exchanged with {@link value}, in either direction. */
  private _syncedText?: string;

  private readonly _ngControlValue = injectNgControlValue();
  /** The bound control's value last reconciled with {@link value}. */
  private _seenBound: unknown = NOT_SEEN;

  constructor() {
    super();
    // `ngModel` / `formControl` write the element directly and never set `value`,
    // so copy their value in - otherwise the effect below overwrites a pre-filled
    // field with the model's empty default. Only real value changes are copied, so
    // typing into an `updateOn: 'blur'` control is not undone.
    effect(() => {
      const bound = this._ngControlValue();
      if (!bound || Object.is(bound.value, this._seenBound)) {
        return;
      }
      this._seenBound = bound.value;
      this.value.set(bound.value == null ? '' : String(bound.value));
    });
    effect(() => this.syncText());
    domEventHandler(this.element, 'blur', () => this.markTouched());
  }

  /** Copies the element's text into {@link value} within the event, so a form read right after sees it. */
  protected readText(): void {
    const text = this._input.value;
    // `change` repeats the text of the last `input`, which must not undo a value set in between.
    if (text === this._syncedText) {
      return;
    }
    this._syncedText = text;
    this.value.set(text);
    // So a form reset in the same frame counts as a change.
    this._seenBound = this._ngControlValue()?.value;
    // A `valueChange` listener may have replaced the value.
    this.syncText();
  }

  private syncText(): void {
    const value = this.value();
    if (value === this._syncedText && this._input.value !== value) {
      // Classic forms wrote the element after the last sync, so its text is the newer one.
      this.value.set(this._input.value);
    } else if (this._input.value !== value) {
      this._input.value = value || '';
    }
    this._syncedText = this._input.value;
  }

  /**
   * Marks the input touched on blur: flips {@link touched} for local consumers
   * (e.g. `jigErrors`) and emits {@link touch} so a bound signal-forms field is
   * marked too. Mirrors `ValueControlBase.markTouched`, which this directive
   * can't inherit (it extends {@link JigBase} as a native-element directive).
   */
  private markTouched(): void {
    this.touched.set(true);
    this.touch.emit();
  }
}
