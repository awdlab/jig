import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  input,
  model,
  type OutputRefSubscription,
  type Signal,
  signal,
  viewChild,
  inject,
} from '@angular/core';
import { type FilterConfig, mapToItems, type JigItem } from '@awdlab/jig/api';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { I18n } from '@awdlab/jig/i18n';
import { JigAutofocus } from '@awdlab/jig/directives';
import { JigDropdownList } from '@awdlab/jig/dropdown-list';
import { JigIcon } from '@awdlab/jig/icon';
import { JigInput } from '@awdlab/jig/input';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigItemView } from '@awdlab/jig/item-view';
import type { PopoverOptions } from '@awdlab/jig/popover';
import { deepMerge, maybeCallback, JigError } from '@awdlab/jig/utils';
import { optionalBooleanAttribute } from '@awdlab/jig/utils-ng';
import { selectControlTemplate } from '@awdlab/jig-themes/templates/select';

import { SelectTemplates, type ValueType } from './select-templates';
import { findByTypedText, TYPEAHEAD_PAUSE } from './typeahead';

import type { SelectFilterOptions } from './types';
import type { IconType } from '@awdlab/jig-custom-types';

/**
 * @category control
 */
@Component({
  selector: 'jig-select',
  templateUrl: './select.html',
  imports: [
    JigPt,
    JigAutofocus,
    JigDropdownList,
    JigInput,
    JigInputField,
    NgTemplateOutlet,
    JigTemplate,
    JigItemView,
    JigIcon,
  ],
  providers: [provideSelf(JigSelect)],
  host: {
    style: 'display: block;',
  },
})
export class JigSelect<
  V,
  Editable extends boolean = false,
  Multiple extends boolean = false,
> extends SelectTemplates<V, Editable, Multiple> {
  public override readonly isFieldControl = true;
  public override readonly hostsClearButton = true;
  private readonly _inputField = inject(JigInputField, { optional: true });
  protected readonly theme = this.injectThemeTemplate(selectControlTemplate, 'root');
  protected readonly i18n = inject(I18n).translations;
  private readonly _dropdown =
    viewChild.required<JigDropdownList<readonly JigItem<unknown, V>[]>>(JigDropdownList);
  private readonly _field = viewChild.required<ElementRef<HTMLElement>>('field');
  private readonly _customEditableInput = contentChild(JigInput);
  /** Whether the filter field takes the focus once the list is open. */
  protected readonly focusFilter = signal(false);
  private _customEditableSub?: OutputRefSubscription;
  private _typed = '';
  private _typedAt = 0;
  private _escapePressed = false;

  /**
   * Options for the popover.
   */
  public readonly popoverOptions = input<PopoverOptions>({});
  protected readonly appliedPopoverOptions = computed<PopoverOptions>(() =>
    deepMerge<PopoverOptions, PopoverOptions>(
      {
        sizeConstraints: {
          width: 1,
          maxWidth: 1,
          minHeight: '250px',
          maxHeight: '700px',
        },
        cache: true,
      },
      this.popoverOptions()
    )
  );
  /**
   * The available options to choose from, as `JigItem` objects. Map a list of
   * plain objects with `transformToJigItems(items, { label, value })` from
   * `@awdlab/jig/api`.
   */
  public readonly options = input<readonly JigItem<unknown, V>[]>([]);
  /**
   * Accepts a boolean value that determines whether the filter is enabled.
   * Alternatively, you can provide `SelectFilterOptions` to customize the filter behavior.
   * @default false
   */
  public readonly filter = input<SelectFilterOptions<JigItem<unknown, V>> | boolean>(false);
  /**
   * The text the options are filtered by. Two-way, so the text the user types
   * into the filter field is readable from outside.
   * @default null
   */
  public readonly filterText = model<string | null>(null);
  /**
   * The icon to display in the filter input.
   */
  public readonly iconFilter = input<IconType>();
  /**
   * The icon to display in the dropdown.
   */
  public readonly iconDropdown = input<IconType>();
  /**
   * Whether the select is virtualized.
   * @default false
   */
  public readonly virtual = input(false, { transform: booleanAttribute });
  /**
   * When {@link virtual} is enabled, this property defines the height of each item in the list.
   */
  public readonly itemHeight = input<number>();
  /**
   * Enable this to allow the user to type in a value that is not in the list.
   * When enabled, the value of the control becomes the label of a selected item or the typed value.
   *
   * Cannot be used with
   * * {@link multiple} selection
   * * {@link filter} without also setting {@link editableAutoFilter} to `false`
   *
   * @default false
   */
  public readonly editable = input<Editable>();
  /**
   * Whether to automatically filter the options based on the user's input in the {@link editable} input.
   * @default true
   */
  public readonly editableAutoFilter = input(true, { transform: booleanAttribute });
  /**
   * Enable this to allow the user to select multiple values.
   * When enabled, the value of the control becomes an array of selected items.
   *
   * This is only applicable when {@link editable} is `false`.
   * @default false
   */
  public readonly multiple = input<Multiple>();
  /**
   * Whether to scroll to the selected item when the dropdown is opened.
   * @default true
   */
  public readonly scrollToSelectedItemOnOpen = input<boolean | ScrollLogicalPosition>(true);
  /**
   * Tabindex for the combobox trigger. Ignored when {@link editable}, where the input is the tab stop.
   * @default 0
   */
  public readonly tabindex = input<number>(0);
  /**
   * Whether to use a checkbox to indicate selection state.
   *
   * This option is true per default when {@link multiple} is `true`.
   * @default multiple()
   */
  public readonly checkbox = input(undefined, { transform: optionalBooleanAttribute });
  /**
   * Text shown in the trigger when no value is selected.
   * @default undefined
   */
  public readonly placeholder = input<string>();

  protected readonly maybeCallback = maybeCallback;

  /** The surrounding field's clear button, while there is a value this select can clear. */
  protected readonly clearButton = computed(() => {
    const field = this._inputField;
    if (this.empty() || this.disabled() || this.readonly() || field?.disabled()) return undefined;
    return field?.clearButtonHost() === this ? field.clearButton() : undefined;
  });

  /**
   * Whether the control holds no value. Drives the empty status class and lets a
   * wrapping {@link JigInputField} float its label. See {@link value}.
   */
  public override readonly empty = computed(() => {
    const v = this.value();
    if (Array.isArray(v)) return v.length === 0;
    if (v === '' && !this.editable())
      return !this._flatOptions().some(option => option.value === v);
    return v == null || v === '';
  });

  private _userChangedEditableInput = false;
  protected get anchorElement(): HTMLElement {
    return (
      (this.element.nativeElement.closest('jig-input-field') as HTMLElement | null) ??
      this.element.nativeElement
    );
  }

  protected readonly currentHighlightedValue = signal<V | null>(null);
  protected readonly valueStr = computed(() => {
    const v = this.value();
    return typeof v === 'string' ? v : null;
  });
  protected readonly valueArray = computed(() => {
    const v = this.value();
    return Array.isArray(v) ? v : v == null ? [] : [v];
  });

  protected readonly appliedFilter: Signal<FilterConfig<JigItem> | boolean> = computed(
    () => this.filter() || this.editable() || false
  );

  private readonly _flatOptions = computed(() => mapToItems(this.options()));

  /** The options matching the value; values without an option are left out of the display. */
  protected readonly selectedItems = computed(() => {
    const options = this._flatOptions();
    const items = this.editable()
      ? [options.find(option => option.label === this.value())]
      : this.valueArray().map(value => options.find(option => option.value === value));
    return items.filter(item => item !== undefined);
  });
  protected readonly selectedItemsValues = computed(() =>
    this.selectedItems().map(item => item.value)
  );
  /** Values of a multiple select that have no option; they stay in the model untouched. */
  private readonly _unknownValues = computed(() => {
    const options = this._flatOptions();
    return this.multiple()
      ? this.valueArray().filter(value => !options.some(option => option.value === value))
      : [];
  });

  constructor() {
    super();
    effect(() => {
      if (this.editable() && this.multiple()) {
        throw new JigError('select', 'Editable and multiple selection cannot be used together');
      }
      if (this.editable() && this.filter()) {
        throw new JigError('select', 'Editable and filtering cannot be used together');
      }
    });
    effect(() => {
      this._customEditableSub?.unsubscribe();
      const editable = this.editable();
      const customEditableInput = this._customEditableInput();
      if (!editable || !customEditableInput) {
        return;
      }

      this._customEditableSub = customEditableInput.value.subscribe(value => {
        this.onEditableChange(value);
      });
      // Set ARIA attributes for accessibility. `role="combobox"` is required so
      // the combobox attributes below are allowed even when the projected input
      // has an implicit role that forbids them (e.g. `<input type="number">` →
      // `spinbutton`, which disallows `aria-autocomplete`). See calendar year field.
      customEditableInput.element.nativeElement.setAttribute('role', 'combobox');
      customEditableInput.element.nativeElement.setAttribute('aria-autocomplete', 'list');
      customEditableInput.element.nativeElement.setAttribute(
        'aria-expanded',
        `${this._dropdown().open()}`
      );
      customEditableInput.element.nativeElement.setAttribute('aria-haspopup', 'listbox');
      customEditableInput.element.nativeElement.setAttribute(
        'aria-controls',
        `${this.inputId()}_listbox`
      );
    });
    effect(() => {
      const el = this._customEditableInput()?.element.nativeElement;
      if (!this.editable() || !el) {
        return;
      }
      const activeId = this._dropdown().highlightedOptionId();
      if (activeId) {
        el.setAttribute('aria-activedescendant', activeId);
      } else {
        el.removeAttribute('aria-activedescendant');
      }
    });
    // After render, so it outlasts the input's own id binding; a consumer-set id is kept.
    afterRenderEffect(() => {
      const customEditableInput = this._customEditableInput();
      if (this.editable() && customEditableInput && !customEditableInput.id()) {
        customEditableInput.element.nativeElement.id = this.inputId();
      }
    });
    effect(() => {
      if (!this.editable()) {
        return;
      }
      const valueSig = this._customEditableInput()?.value;
      if (valueSig) {
        valueSig.set((this.value() as string) || '');
      }
    });
    effect(() => {
      if (!this.editable()) {
        return;
      }
      const hasOptions = !!this._dropdown().displayedItems().length;
      if (!this._userChangedEditableInput) {
        return;
      }
      this._userChangedEditableInput = false;
      if (hasOptions) {
        this.show();
      } else {
        this.hide();
      }
    });
  }

  protected onKeyDown(event: KeyboardEvent) {
    const target = event.target;
    this._escapePressed = event.key === 'Escape';
    // A button inside the trigger, such as the field's clear button, keeps its own keys.
    if (target instanceof Element && target.closest('button')) {
      return;
    }
    // In a text field, a space is text.
    if (event.key === ' ' && target instanceof HTMLInputElement) {
      return;
    }
    if (this.typeahead(event)) {
      event.stopPropagation();
      event.preventDefault();
      return;
    }
    const open = this._dropdown().open();
    if (open) {
      this._dropdown().onKeyDown(event);
    }
    // if event is not handled by the listbox, we can handle it here
    if (event.defaultPrevented || this.readonly() || this.disabled()) {
      return;
    }
    const isToggleKey = event.key === 'Enter' || event.key === ' ';
    if (!isToggleKey && (open || !this.opensOnArrowKey(event))) {
      return;
    }
    if (open) {
      this.hide();
    } else {
      this.openByUser(true);
    }
    event.stopPropagation();
    event.preventDefault();
  }

  /** Arrow keys open the list, except in a number field, which steps its own value with them. */
  private opensOnArrowKey(event: KeyboardEvent): boolean {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return false;
    }
    const isNumberField =
      event.target instanceof HTMLInputElement && event.target.type === 'number';
    return event.altKey || !isNumberField;
  }

  /** Moves the highlight to the option starting with the typed text, opening the list if needed. */
  private typeahead(event: KeyboardEvent): boolean {
    if (this.editable() || this.filter() || this.readonly() || this.disabled()) {
      return false;
    }
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) {
      return false;
    }
    const typed = event.timeStamp - this._typedAt < TYPEAHEAD_PAUSE ? this._typed : '';
    const onCombobox = this._field().nativeElement.contains(event.target as Node);
    if (!onCombobox || (event.key === ' ' && !typed)) {
      return false;
    }
    this._typed = typed + event.key;
    this._typedAt = event.timeStamp;

    const options = this._flatOptions();
    const current = this._dropdown().highlightedValue() ?? this.valueArray().at(-1);
    const match = findByTypedText(
      options,
      this._typed,
      options.findIndex(option => option.value === current)
    );
    this.show();
    if (match) {
      this._dropdown().highlight(match.value);
    }
    return true;
  }

  private openByUser(focusFilter: boolean) {
    this.focusFilter.set(focusFilter);
    this.show();
  }

  /** Picking an option with the mouse leaves the focus in the filter field. */
  protected onListMouseDown(event: MouseEvent) {
    if (this.filter() && (event.target as Element).closest('[role="listbox"]')) {
      event.preventDefault();
    }
  }

  /** Gives the focus back to the combobox when it is inside the closing list. */
  protected restoreFocus() {
    this.focusFilter.set(false);
    const host = this.element.nativeElement;
    const { activeElement, body } = host.ownerDocument;
    const inList =
      host.contains(activeElement) && !this._field().nativeElement.contains(activeElement);
    // On Escape the browser has already hidden the list and dropped its focus.
    if (inList || (this._escapePressed && activeElement === body)) {
      this.focusTrigger();
    }
  }

  private focusTrigger() {
    this._field()
      .nativeElement.querySelector<HTMLElement>('input, [role="combobox"]')
      ?.focus({ preventScroll: true });
  }

  protected onPopoverClosed() {
    this._dropdown().clearHighlight();
    this.potentiallyBlurred();
    this.currentHighlightedValue.set(null);
    const filter = this.filter();
    if (filter === true || (typeof filter === 'object' && filter.clearFilterOnClose)) {
      if (!this.editable()) {
        this.filterText.set('');
      }
    }
  }

  protected onSelect(value: ValueType<V, false, Multiple> | null) {
    if (this.editable()) {
      const item = this._flatOptions().find(option => option.value === value);
      if (item) {
        this.value.set(maybeCallback(item.label) as ValueType<V, Editable, Multiple>);
      }
    } else {
      let v = value as ValueType<V, Editable, Multiple>;
      if (Array.isArray(v)) {
        v = [...this._unknownValues(), ...v] as ValueType<V, Editable, Multiple>;
      }
      if (this.value() !== v) {
        this.value.set(v);
      }
    }
  }

  /**
   * Opens the list from a pointer click anywhere on a wrapping `jig-input-field`
   * (its padding included), matching a click on the trigger itself. Delegated by
   * the field so it works regardless of the select's `tabindex`.
   */
  public override focusFromPointer(event: MouseEvent): boolean {
    if (this.disabled()) {
      return false;
    }
    // Adornments projected next to the select (buttons, links) stay in charge of their own click.
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('button, a[href], [tabindex]:not([tabindex="-1"])')) {
      return false;
    }
    this.focusAndShow(event);
    return true;
  }

  /**
   * Focuses the combobox (or the editable input) and opens the list. A touch leaves the filter
   * field alone, which would bring up the on-screen keyboard.
   */
  protected focusAndShow(event: MouseEvent) {
    if (this.disabled()) {
      return;
    }
    this.focusTrigger();
    this.openByUser((event as PointerEvent).pointerType !== 'touch');
  }

  /**
   * Shows the select dropdown.
   */
  public show() {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this._dropdown().show();
  }

  /**
   * Hides the select dropdown.
   */
  public hide() {
    this._dropdown().hide();
  }

  /** Empties the selection (invoked by a surrounding field's clear button). */
  public override clearValue(): boolean {
    if (this.disabled() || this.readonly()) {
      return true;
    }
    this.value.set((this.multiple() ? [] : null) as ValueType<V, Editable, Multiple> | null);
    if (this.editable()) {
      this.filterText.set(null);
    }
    this.focusTrigger();
    return true;
  }

  protected onEditableChange(value: string | null) {
    // A projected input also reports the text synced into it, which is no user input.
    if (this.editable() && (value ?? '') !== (this.value() ?? '')) {
      this.value.set(maybeCallback(value) as ValueType<V, Editable, Multiple>);
      this._userChangedEditableInput = true;
      if (this.editableAutoFilter()) {
        this.filterText.set(value);
      }
    }
  }

  // Popover panel focus lives outside the host, so a plain focusout can't tell a
  // real blur from opening the list — mark touched from this popover-aware check
  // instead.
  protected potentiallyBlurred() {
    setTimeout(() => {
      if (this.element.nativeElement.contains(document.activeElement) || this._dropdown().open()) {
        return;
      }
      this.markTouched();
    });
  }
}
