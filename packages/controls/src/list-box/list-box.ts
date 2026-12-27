import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  effect,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChild,
  inject,
  output,
} from '@angular/core';
import {
  type FilterConfigInternal,
  filterOptions,
  flatItems,
  mapToItems,
  type JigItem,
  type JigItemsValue,
} from '@awdlab/jig/api';
import { elementSizeSignal, JigTemplate } from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { JigCheckbox } from '@awdlab/jig/checkbox';
import { I18n } from '@awdlab/jig/i18n';
import { JigScroller, JigScrollerItem } from '@awdlab/jig/scroller';
import { createConditionalSpinner } from '@awdlab/jig/spinner';
import { maybeCallback } from '@awdlab/jig/utils';
import { asyncComputed, hostOrGeneratedId } from '@awdlab/jig/utils-ng';
import { listBoxControlTemplate } from '@awdlab/jig-themes/templates/list-box';

import { ListBoxTemplates, type ValueType } from './list-box-templates';

/** Keys that move the highlight. */
const NAVIGATION_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp'];

/** Paging step when no row has been rendered yet, so no row height can be measured. */
const DEFAULT_PAGE_SIZE = 10;

/** Home and End belong to the caret whenever they arrive from a text field the user has typed in. */
function movesCaret(event: KeyboardEvent): boolean {
  if (event.key !== 'Home' && event.key !== 'End') {
    return false;
  }
  const target = event.target;
  return (
    (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) && !!target.value
  );
}

/**
 * @category control
 */
@Component({
  selector: 'jig-list-box',
  templateUrl: './list-box.html',
  imports: [NgTemplateOutlet, JigScroller, JigScrollerItem, JigCheckbox, JigTemplate, JigPt],
  providers: [provideSelf(JigListBox)],
  host: {
    '[attr.tabindex]': 'focusable() ? 0 : null',
    '(keydown)': 'onKeyDown($event)',
    '(focusout)': 'currentHighlightedValue.set(null)',
    role: 'listbox',
    '[attr.aria-activedescendant]': 'highlightedOptionId()',
    '[attr.aria-multiselectable]': '!!multiple()',
    '[attr.aria-label]': 'label()',
    '[attr.aria-labelledby]': 'labelledBy()',
    '[id]': 'inputId()',
  },
})
export class JigListBox<
  Items extends readonly JigItem[],
  Multiple extends boolean = false,
> extends ListBoxTemplates<Items, Multiple> {
  /**
   * The ID for the control, rendered on its host. Defaults to the host's `id` attribute, else a
   * generated id.
   */
  public override readonly inputId = input<string>(hostOrGeneratedId());

  protected readonly i18n = inject(I18n).translations;
  protected readonly theme = this.injectThemeTemplate(listBoxControlTemplate, {
    root: true,
    invalid: () => this.invalidState(),
    empty: () => !this.displayedItems().length,
    separator: () => this.separator(),
  });

  private readonly _scroller = viewChild.required<JigScroller<JigItemsValue<Items>>>(JigScroller);

  /**
   * Whether to scroll to the selected item whenever the list box becomes visible, such as on
   * every opening of the popover it sits in.
   * Pass a `ScrollLogicalPosition` to control where the item lands in the viewport.
   * @default false
   */
  public readonly scrollToSelectedItemOnInit = input<boolean | ScrollLogicalPosition>(false);
  /**
   * Whether hovering an item selects it.
   * @default false
   */
  public readonly selectOnHover = input(false, { transform: booleanAttribute });
  /**
   * Whether each group is broken off from what precedes it — a divider, a gap, or both,
   * depending on the theme. Only affects grouped items; the first entry never gets one.
   * @default false
   */
  public readonly separator = input(false, { transform: booleanAttribute });
  /**
   * Whether the list box itself is focusable and participates in keyboard navigation.
   * @default true
   */
  public readonly focusable = input(true, { transform: booleanAttribute });
  /**
   * Whether a spinner covers the list. Set this while items are being fetched, so the
   * wait is shown where the items will appear instead of on the host's own field.
   * @default false
   */
  public readonly loading = input(false, { transform: booleanAttribute });

  /**
   * Emitted when an item is clicked, carrying the value of that item.
   */
  public readonly itemClicked = output<JigItemsValue<Items>>();

  protected readonly maybeCallback = maybeCallback;

  public readonly displayedItems = computed(() => flatItems(this.filteredItems()));

  protected readonly valueArray = computed(() => {
    const v = this.value();
    return (Array.isArray(v) ? v : v == null ? [] : [v]) as JigItemsValue<Items>[];
  });
  public readonly currentHighlightedValue = signal<JigItemsValue<Items> | null>(null);

  /** DOM id of an option row. */
  public optionId(value: JigItemsValue<Items>): string {
    return `${this.inputId()}_option_${value}`;
  }

  /**
   * The option id the highlight currently sits on, or `null`. A host that owns focus
   * itself — a combobox input driving this list box — points its own
   * `aria-activedescendant` at this rather than rebuilding the id.
   */
  public readonly highlightedOptionId = computed(() => {
    const value = this.currentHighlightedValue();
    return value == null ? null : this.optionId(value);
  });

  protected readonly filteredItems = asyncComputed(async () => {
    const filter = !!this.filter();
    const appliedFilterOptions = this._appliedFilterOptions();
    const filterText = this.filterText();

    if (!filter || !filterText) {
      return this.items();
    }
    return await filterOptions(this.items(), filterText, appliedFilterOptions);
  }, []);

  private readonly _appliedFilterOptions = computed(() => {
    const filter = this.filter();
    const providedFilterArgs = typeof filter === 'boolean' ? {} : filter;
    const options: FilterConfigInternal<JigItem> = {
      filterFieldsCallback: item => item.label,
      fieldItems: 'items',
      splitWords: true,
      caseSensitive: false,
      filterFn: 'contains',
      ...providedFilterArgs,
    };
    return options;
  });

  protected readonly filterIsExecuting = this.filteredItems.isRunning;

  /** Holds its state while the filter runs, so the message never comes early or flickers. */
  protected readonly showEmpty = linkedSignal<
    { empty: boolean; loading: boolean; filtering: boolean },
    boolean
  >({
    source: () => ({
      empty: !this.displayedItems().length,
      loading: this.loading(),
      filtering: this.filterIsExecuting() || !this.filteredItems.firstRunCompleted(),
    }),
    computation: ({ empty, loading, filtering }, previous) =>
      !loading && (filtering ? (previous?.value ?? false) : empty),
  });

  private readonly _size = elementSizeSignal(this.element);
  private readonly _hasSize = computed(() => this._size().height > 0);

  constructor() {
    super();
    createConditionalSpinner(computed(() => this.loading() || this.filterIsExecuting()));

    effect(() => {
      const currentHighlightedValue = this.currentHighlightedValue();
      if (currentHighlightedValue == null) {
        return;
      }
      const index = flatItems(this.filteredItems()).findIndex(
        option => option.value === currentHighlightedValue
      );
      if (index >= 0) {
        this._scroller().scrollToIndex(index);
      } else if (this.filteredItems.firstRunCompleted() && !this.filterIsExecuting()) {
        // Filtered out: Enter must not select an item that is not shown.
        this.currentHighlightedValue.set(null);
      }
    });

    afterRenderEffect(onCleanup => {
      if (!this._hasSize() || !this.filteredItems.firstRunCompleted()) {
        return;
      }
      const position = this.scrollToSelectedItemOnInit();
      let frame = 0;
      const scroll = () => {
        // A popover is hidden, and not at its final size, until it is positioned.
        if (!this.element.nativeElement.checkVisibility({ visibilityProperty: true })) {
          frame = requestAnimationFrame(scroll);
          return;
        }
        this.scrollToCurrentItem(position);
      };
      scroll();
      onCleanup(() => cancelAnimationFrame(frame));
    });
  }

  /** Shows the highlighted item, else the selected one if `position` asks for it. */
  private scrollToCurrentItem(position: boolean | ScrollLogicalPosition) {
    untracked(() => {
      const highlighted = this.currentHighlightedValue();
      const current = highlighted ?? (position ? this.valueArray()[0] : null);
      const index = this.displayedItems().findIndex(option => option.value === current);
      if (current != null && index >= 0) {
        this._scroller().scrollToIndex(index, typeof position === 'string' ? position : 'nearest');
      }
    });
  }

  public onKeyDown(event: KeyboardEvent) {
    if (NAVIGATION_KEYS.includes(event.key) && !movesCaret(event)) {
      event.stopPropagation();
      event.preventDefault();
      const flattenedItems = mapToItems(this.filteredItems());
      const paging = event.key === 'PageDown' || event.key === 'PageUp';
      // Measured outside the update callback, which must stay free of DOM reads.
      const step = paging ? this.pageSize() : 0;
      this.currentHighlightedValue.update(currentValue => {
        const enabledItems = flattenedItems.filter(item => !item.disabled);
        if (enabledItems.length === 0) {
          return null;
        }
        const lastIndex = enabledItems.length - 1;
        if (event.key === 'Home') {
          return enabledItems[0]?.value;
        }
        if (event.key === 'End') {
          return enabledItems[lastIndex]?.value;
        }

        const currentHighlightIndex = enabledItems.findIndex(
          option => option.value === currentValue
        );
        const currentIndex =
          currentHighlightIndex >= 0
            ? currentHighlightIndex
            : enabledItems.findIndex(
                option => option.value === this.valueArray()[this.valueArray().length - 1]
              );

        const forwards = event.key === 'ArrowDown' || event.key === 'PageDown';
        if (currentIndex === -1) {
          return forwards ? enabledItems[0]?.value : enabledItems[lastIndex]?.value;
        }

        // Arrows wrap around the ends; paging stops there, as a listbox is expected to.
        if (paging) {
          const paged = currentIndex + (forwards ? step : -step);
          return enabledItems[Math.min(lastIndex, Math.max(0, paged))]?.value;
        }
        const nextIndex = forwards ? currentIndex + 1 : currentIndex - 1;
        if (nextIndex < 0) {
          return enabledItems[lastIndex]?.value;
        }
        if (nextIndex > lastIndex) {
          return enabledItems[0]?.value;
        }
        return enabledItems[nextIndex]?.value;
      });
    } else if (this.selectable() && (event.key === 'Enter' || event.key === ' ')) {
      const currentHighlightedValue = this.currentHighlightedValue();
      if (currentHighlightedValue !== null) {
        event.stopImmediatePropagation();
        event.preventDefault();
        this.onSelect(currentHighlightedValue);
      }
    }
  }

  public scrollToIndex(index: number) {
    this._scroller().scrollToIndex(index);
  }

  /** Rows that fit the scroll port, the step `PageUp`/`PageDown` moves by. */
  private pageSize(): number {
    const port = this.element.nativeElement;
    const row = port.querySelector<HTMLElement>('[role="option"]')?.offsetHeight ?? 0;
    // A measured port that fits a single row pages by one; only an unmeasurable one guesses.
    return row ? Math.max(1, Math.floor(port.clientHeight / row)) : DEFAULT_PAGE_SIZE;
  }

  protected onSelect(value: JigItemsValue<Items>) {
    this.select(value);
    this.itemClicked.emit(value);
  }

  protected select(value: JigItemsValue<Items>) {
    if (this.multiple()) {
      const currentValue = (this.value() as Array<JigItemsValue<Items>>) ?? [];
      if (!currentValue.includes(value)) {
        this.value.set([...currentValue, value] as ValueType<Items, Multiple>);
      } else {
        this.value.set(currentValue.filter(item => item !== value) as ValueType<Items, Multiple>);
      }
    } else {
      if (this.value() !== value) {
        this.value.set(value as ValueType<Items, Multiple>);
      }
    }
    this.markTouched();
  }
}
