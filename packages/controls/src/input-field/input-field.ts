import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  inject,
  input,
  signal,
  type TemplateRef,
  viewChild,
} from '@angular/core';
import { JIG_CONFIG } from '@awdlab/jig/api/ng';
import { JigBase, JIG_CONTROL, provideSelf, JigPt, ValueControlBase } from '@awdlab/jig/base';
import { JigButton } from '@awdlab/jig/button';
import { JigFor } from '@awdlab/jig/directives';
import { I18n } from '@awdlab/jig/i18n';
import { JigIcon } from '@awdlab/jig/icon';
import { optionalBooleanAttribute, toggleIdRefs } from '@awdlab/jig/utils-ng';
import { inputFieldControlTemplate } from '@awdlab/jig-themes/templates/input-field';

import type { CustomKind, IconType } from '@awdlab/jig-custom-types';

/**
 * @category control
 */
@Component({
  imports: [NgTemplateOutlet, JigPt, JigIcon, JigButton, JigFor],
  selector: 'jig-input-field',
  templateUrl: './input-field.html',
  host: {
    '[inert]': 'disabled()',
  },
  providers: [provideSelf(JigInputField)],
})
export class JigInputField extends JigBase<'inputField'> {
  protected readonly theme = this.injectThemeTemplate(inputFieldControlTemplate, {
    host: true,
    filled: () => this.filled(),
  });
  protected readonly i18n = inject(I18n).translations;
  private readonly _config = inject(JIG_CONFIG);

  /**
   * Label for the input field
   * @default null
   */
  public readonly label = input<string | null>(null);
  /**
   * Ids added to the projected control's `aria-labelledby`, after the field {@link label}.
   * @default null
   */
  public readonly labelledBy = input<string | null>(null);
  /**
   * The id the {@link label} names when the projected content isn't a jig control, such as a
   * custom `role="button"`. Otherwise the label follows the control's own `inputId`.
   * @default undefined
   */
  public readonly labelFor = input<string>();
  /**
   * The kind of label presentation
   * @todo add link to custom kind documentation subsection label
   * @default undefined
   */
  public readonly labelKind = input<CustomKind<'inputFieldLabel'>>(undefined as never);
  /**
   * Mark the {@link label} when the projected control is required — every form
   * paradigm reports that automatically. Unset (or `null`) inherits the global
   * `defaults.inputField.showRequiredMarker` config.
   */
  public readonly showRequiredMarker = input(undefined, { transform: optionalBooleanAttribute });
  /**
   * Show clear button. Hidden while {@link readonly} is set, since clearing
   * writes to the projected control.
   * @default false
   */
  public readonly showClearButton = input(false, { transform: booleanAttribute });
  /**
   * Custom icon for the clear button. Use with {@link showClearButton}.
   * @default undefined
   */
  public readonly iconClearButton = input<IconType>();
  /**
   * Tabindex for the input field itself.
   * When another focusable (input) element is present inside the input field, this should be set to -1.
   * @default -1
   */
  public readonly tabindex = input<number>(-1);
  /**
   * Explicitly apply invalid state styling on the field chrome. The field does
   * not compute validity — it also reflects its projected control's own gated
   * invalid state ({@link JigBase.invalidState}). Set this only to force the
   * invalid look regardless of the child.
   * @default false
   */
  public readonly invalid = input(false, { transform: booleanAttribute });
  /**
   * Explicitly apply readonly state styling
   * @default false
   */
  public readonly readonly = input(false, { transform: booleanAttribute });
  /**
   * Explicitly apply disabled state styling
   * @default false
   */
  public readonly disabled = input(false, { transform: booleanAttribute });

  private readonly _projectedControls = contentChildren(JIG_CONTROL, { descendants: true });
  /**
   * The projected primary control (input, mask, calendar, …), used to delegate
   * pointer focus, clearing and stepping. Auxiliary controls inside the field
   * (buttons, icons, spin buttons, …) are skipped via `isFieldControl`, so
   * their placement/order never shadows the actual input.
   */
  public readonly control = computed(() => this._projectedControls().find(c => c.isFieldControl));

  /**
   * Whether the projected control holds content. Drives float-label detection
   * component-side (from the control's `empty` signal) so it works for every
   * field control — select, calendar, mask-input — not just native inputs.
   */
  protected readonly filled = computed(() => {
    const control = this.control();
    return !!control && !control.empty();
  });

  /**
   * The invalid state the field chrome renders: the explicit {@link invalid}
   * input, or the projected control's own gated invalid state.
   */
  public override readonly invalidState = computed(
    () => this.invalid() || !!this.control()?.invalidState()
  );

  /** The primary control, if it would render the clear button itself. */
  private readonly _hostingControl = computed(() => {
    const control = this.control();
    return control instanceof ValueControlBase && control.hostsClearButton ? control : undefined;
  });

  /** Whether the field holds a text input of its own, next to whatever else it projects. */
  private readonly _hasOwnTextInput = signal(false);
  /**
   * The control that renders {@link clearButton} in place of the field. A text
   * input next to it keeps the button with the field, which then clears the input.
   */
  public readonly clearButtonHost = computed(() =>
    this._hasOwnTextInput() ? undefined : this._hostingControl()
  );

  private readonly _clearButton = viewChild<TemplateRef<unknown>>('clearButtonTemplate');
  /** The clear button, if the field offers one. */
  public readonly clearButton = computed(() =>
    this.showClearButton() && !this.readonly() ? this._clearButton() : undefined
  );

  /** Whether the label renders its required marker. */
  protected readonly requiredMarker = computed(
    () =>
      (this.showRequiredMarker() ?? this._config.defaults.inputField.showRequiredMarker) &&
      !!this.control()?.requiredState()
  );

  /** The primary control's element when it is a native input/textarea. */
  private readonly _inputElement = computed(() => {
    const el = this.control()?.element.nativeElement;
    return el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')
      ? (el as HTMLInputElement | HTMLTextAreaElement)
      : undefined;
  });

  /** The id the {@link label} points at: {@link labelFor}, else the projected control's own. */
  protected readonly labelTarget = computed(
    () =>
      this.labelFor() ??
      (this.control() as Partial<{ inputId: () => string }> | undefined)?.inputId?.() ??
      ''
  );

  constructor() {
    super();
    this.initializeAutoThemeClasses('label-kind', this.labelKind);
    afterRenderEffect(() => {
      this.control();
      this._hasOwnTextInput.set(
        !!this.element.nativeElement.querySelector(':scope > div > :is(input, textarea)')
      );
    });
    afterRenderEffect(onCleanup => {
      const labelledBy = this.labelledBy();
      const labelTarget = this.labelTarget();
      const target =
        labelledBy && labelTarget
          ? this.element.nativeElement.querySelector<HTMLElement>(`#${CSS.escape(labelTarget)}`)
          : null;
      if (!labelledBy || !target) {
        return;
      }
      toggleIdRefs(target, 'aria-labelledby', labelledBy, 'append');
      onCleanup(() => toggleIdRefs(target, 'aria-labelledby', labelledBy, 'remove'));
    });
  }

  protected clicked(event: MouseEvent) {
    // Give the projected control a chance to place focus from the pointer
    // location (e.g. mask-input selects the section nearest the click). If it
    // handles the event, skip the primitive focusing below.
    if (this.control()?.focusFromPointer(event)) return;

    if (!(event.target instanceof Node)) return;

    const root = this.element.nativeElement;
    const targetElement = event.target instanceof Element ? event.target : null;

    // Controls that open/toggle on click (select combobox, calendar field) expose
    // their interactive host as the focusable element (tabindex="0") -> redirect click there.
    const focusable = root.querySelector<HTMLElement>('[tabindex="0"]');
    if (focusable && !focusable.contains(event.target)) {
      focusable.click();
      return;
    }

    // Keep real projected actions (buttons, links, explicit tab stops) in charge of their own click.
    const interactiveTarget = targetElement?.closest(
      'button, a[href], select, [role="button"], [tabindex]:not([tabindex="-1"])'
    );
    if (interactiveTarget && root.contains(interactiveTarget)) {
      return;
    }

    // Plain input fields: clicking the field chrome or non-interactive adornments should focus
    // the actual input, even when the pointer target is SVG content inside an icon/state control.
    this._inputElement()?.focus();
  }

  protected clearButtonClicked(event: MouseEvent) {
    event.stopPropagation();
    // Controls that manage their own value (e.g. mask-input) clear via the hook;
    // the DOM fallback below only works for plain text inputs.
    const control = this.control();
    // Next to a text input, a control that would host the button leaves clearing to the input.
    const yieldsToInput = !!this._hostingControl() && !this.clearButtonHost();
    if (!yieldsToInput && control?.clearValue()) {
      return;
    }
    const inputElement = this.element.nativeElement.querySelector('input, textarea');
    if (inputElement) {
      (inputElement as HTMLInputElement | HTMLTextAreaElement).value = '';
      inputElement.dispatchEvent(new Event('input', { bubbles: true }));
      inputElement.dispatchEvent(new Event('change', { bubbles: true }));
      (inputElement as HTMLInputElement | HTMLTextAreaElement).focus();
    }
  }
}
