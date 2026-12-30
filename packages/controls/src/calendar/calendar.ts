import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  type Signal,
  signal,
  viewChild,
} from '@angular/core';
import { JigTemplate, Platform } from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { I18n } from '@awdlab/jig/i18n';
import { JigIcon } from '@awdlab/jig/icon';
import { JigInput } from '@awdlab/jig/input';
import { JigInputField } from '@awdlab/jig/input-field';
import { formatDate, getDateOrTimeMask, JigMaskInput, parseDate } from '@awdlab/jig/mask-input';
import { JigPopover } from '@awdlab/jig/popover';
import { JigSelect } from '@awdlab/jig/select';
import { injectNativePicker, type JigNativePicker } from '@awdlab/jig/time-input';
import { JigError, throwExp } from '@awdlab/jig/utils';
import { calendarControlTemplate } from '@awdlab/jig-themes/templates/calendar';

import { clampToBounds, isSelectable } from './bounds';
import { CalendarTemplates } from './calendar-templates';
import { JigCalendarDays } from './days/days';
import { isYearHalfTyped, nativeBounds, parseNativeDate, toNativeDate } from './native';
import { JigCalendarTime } from './time/time';
import {
  type CalendarDisabledDates,
  type DayModel,
  type Month,
  MONTHS,
  type WeekDay,
} from './types';

import type { JigItem } from '@awdlab/jig/api';

function generateYearOptions(): JigItem[] {
  const MAX_ITEMS = 200;
  const currentYear = new Date().getFullYear();
  return Array.from({ length: MAX_ITEMS }, (_, i) => ({
    label: (currentYear - MAX_ITEMS / 2 + i).toString(),
    value: currentYear - MAX_ITEMS / 2 + i,
  }));
}

type MonthItemType = JigItem<{ $: (typeof MONTHS)[number] }, '$'>;

/**
 * @category control
 */
@Component({
  selector: 'jig-calendar',
  templateUrl: './calendar.html',
  imports: [
    NgTemplateOutlet,
    JigTemplate,
    JigPt,
    JigInput,
    JigIcon,
    JigSelect,
    JigPopover,
    JigCalendarDays,
    JigCalendarTime,
    JigInputField,
    JigMaskInput,
  ],
  providers: [provideSelf(JigCalendar)],
  host: {
    '[style.display]': '"block"',
    '[style.width]': 'inline() ? "fit-content" : "100%"',
    '[attr.aria-invalid]': 'invalidState() ? "true" : null',
    '[attr.aria-required]': 'requiredState() ? "true" : null',
  },
})
export class JigCalendar extends CalendarTemplates {
  /**
   * Set the first day of the week.
   * @default monday
   */
  public readonly firstDayOfWeek = input<WeekDay>('monday');
  /**
   * Whether to show the time input.
   * @default false
   */
  public readonly showTime = input(false, { transform: booleanAttribute });
  /**
   * Whether to show seconds in the time input.
   * @default false
   */
  public readonly showSeconds = input(false, { transform: booleanAttribute });
  /**
   * Whether to show the calendar inline instead of with a input field & popup.
   * @default false
   */
  public readonly inline = input(false, { transform: booleanAttribute });
  /**
   * The format of the date displayed in the input field.
   * @default MM/dd/yyyy
   */
  public readonly format = input('MM/dd/yyyy');
  /**
   * Space-separated ids of elements that describe the control, such as a `jig-hint`'s `controlId`.
   * Set as `aria-describedby` on the date input, or on the calendar group when {@link inline}.
   * @default null
   */
  public readonly describedBy = input<string | null>(null);
  /**
   * The earliest selectable date, compared by day. Earlier days render disabled but stay navigable.
   * A signal forms `min()` rule binds here automatically.
   * @default null
   */
  public readonly min = input<Date | null, Date | null | undefined>(null, {
    transform: v => v ?? null,
  });
  /**
   * The latest selectable date, compared by day. Later days render disabled but stay navigable.
   * A signal forms `max()` rule binds here automatically.
   * @default null
   */
  public readonly max = input<Date | null, Date | null | undefined>(null, {
    transform: v => v ?? null,
  });
  /**
   * Days that cannot be selected on top of {@link min} / {@link max}: a list compared by day, or a predicate returning `true` for a disabled day.
   * A predicate runs for every rendered day cell on each change, so keep it cheap and pass a stable reference.
   * @default null
   */
  public readonly disabledDates = input<CalendarDisabledDates>(null);

  /**
   * When to use the platform's own date picker: `auto` on touch devices, `always`, or `never`.
   * The native field ignores {@link format} and shows the date in the device's own format; {@link inline} ignores this.
   * @default auto
   */
  public readonly native = input<JigNativePicker>('auto');

  private readonly _popover = viewChild<JigPopover>(JigPopover);
  private readonly _mask = viewChild(JigMaskInput);
  private readonly _native = viewChild('native', { read: JigInput });
  private readonly _trigger = viewChild('trigger', { read: ElementRef<HTMLElement> });
  private readonly _platform = inject(Platform);
  protected readonly i18n = inject(I18n).translations;
  public override readonly isFieldControl = true;
  protected readonly theme = this.injectThemeTemplate(calendarControlTemplate);

  private readonly _inputField = inject(JigInputField, { optional: true });
  protected readonly popupLabel = computed(
    () => this.label() ?? this._inputField?.label() ?? this.i18n['calendar_selectDate']()
  );

  protected readonly isNative = injectNativePicker(() => (this.inline() ? 'never' : this.native()));

  // The mask, not `value`, knows half-typed text; a native field always shows a placeholder.
  public override readonly empty = computed(
    () => !this.isNative() && (this._mask()?.empty() ?? this.value() == null)
  );
  protected get anchorElement(): HTMLElement {
    return (
      (this.element.nativeElement.closest('jig-input-field') as HTMLElement | null) ??
      this.element.nativeElement
    );
  }
  /** Re-emits only when the displayed month actually changes, so a host that rebinds an equal `Date` does not undo the user's navigation. */
  private readonly _valueYearMonth = computed(
    () => {
      const value = this.value();
      return value ? { year: value.getFullYear(), month: value.getMonth() } : null;
    },
    { equal: (a, b) => a?.year === b?.year && a?.month === b?.month }
  );

  protected readonly year = linkedSignal(
    () => this._valueYearMonth()?.year || new Date().getFullYear()
  );
  protected readonly month = linkedSignal(
    () => this._valueYearMonth()?.month ?? new Date().getMonth()
  );
  protected readonly yearOptions = generateYearOptions();
  protected readonly monthOptions: Signal<JigItem<MonthItemType>[]> = computed(() => {
    const months = Array.from(
      { length: 12 },
      (_, i) =>
        <JigItem>{
          label:
            this.i18n[
              `calendar_months_${MONTHS[i] ?? throwExp('calendar', 'invalid month index')}`
            ],
          value: MONTHS[i],
          testId: `calendar-month-${MONTHS[i]}`,
        }
    );
    return months;
  });
  protected readonly valueStr = computed(() => {
    const value = this.value();
    const format = this.format();
    if (!value) {
      return null;
    }
    return formatDate(value, format);
  });
  private readonly _nativeTime = computed(() =>
    this.showTime() ? (this.showSeconds() ? 'seconds' : 'minutes') : null
  );
  protected readonly nativeValue = computed(() =>
    toNativeDate(this.value() ?? null, this._nativeTime())
  );
  protected readonly nativeBounds = computed(() =>
    nativeBounds(this.min(), this.max(), this._nativeTime())
  );
  protected readonly maskCfg = computed(() => {
    const format = this.format();
    const mask = getDateOrTimeMask(format);
    const value = this.value();
    if (!value) {
      return mask;
    }
    // Narrow the day field's max to the current month's length (leap-aware) so
    // the mask wraps/limits the day correctly within the month (e.g. Feb caps at
    // 28/29, stepping up from 28 wraps to 1). The mask keeps the typed value
    // across this change because only min/max — not the structure — differs.
    const daysInMonth = new Date(value.getFullYear(), value.getMonth() + 1, 0).getDate();
    return mask.map(seg =>
      typeof seg !== 'string' && seg.kind === 'number' && seg.segment === 'day'
        ? { ...seg, max: daysInMonth }
        : seg
    );
  });

  protected readonly previousMonth = () => {
    const currentMonth = this.month();
    const currentYear = this.year();
    if (currentMonth === 0) {
      this.year.set(currentYear - 1);
      this.month.set(11); // December
    } else {
      this.month.set(currentMonth - 1);
    }
  };

  protected readonly nextMonth = () => {
    const currentMonth = this.month();
    const currentYear = this.year();
    if (currentMonth === 11) {
      this.year.set(currentYear + 1);
      this.month.set(0); // January
    } else {
      this.month.set(currentMonth + 1);
    }
  };

  protected selectMonth(month: Month) {
    this.month.set(MONTHS.indexOf(month));
  }

  protected selectYear(year: number) {
    this.year.set(year);
  }

  protected selectDay(day: DayModel) {
    const newValue = new Date(this.value() ?? this.defaultTime());
    // All at once: month by month, a 31st would overflow into the next one.
    newValue.setFullYear(this.year(), this.month() + day.monthOffset, day.date);
    if (isSelectable(newValue, this.min(), this.max(), this.disabledDates())) {
      this.value.set(newValue);
    }
  }

  /** Now, cut down to the time parts the calendar shows. */
  private defaultTime(): Date {
    const now = new Date();
    if (!this.showTime()) {
      now.setHours(0, 0, 0, 0);
    } else if (!this.showSeconds()) {
      now.setSeconds(0, 0);
    } else {
      now.setMilliseconds(0);
    }
    return now;
  }

  protected changeTime(newTime: Date | null) {
    if (!newTime) {
      this.value.set(null);
      return;
    }
    const currentValue = this.value();
    if (currentValue) {
      const newValue = new Date(currentValue);
      newValue.setHours(newTime.getHours());
      newValue.setMinutes(newTime.getMinutes());
      newValue.setSeconds(newTime.getSeconds());
      this.value.set(newValue);
    }
  }

  /**
   * Places focus from a pointer event: forwards the location to the embedded
   * mask so the section nearest the cursor is selected, then opens the popup.
   * On touch devices only the trigger icon opens it.
   * Implemented as the `JigBase.focusFromPointer` hook so it also works when the
   * calendar is wrapped in a `jig-input-field` — the outer field delegates the
   * click here (with the real coordinates) instead of synthesising a
   * coordinate-less click. Invoked by the calendar's own field click too.
   * An inline calendar claims the click so its days and buttons handle it themselves.
   */
  public override focusFromPointer(event: MouseEvent): boolean {
    if (this.inline()) return true;
    const native = this._native()?.element.nativeElement as HTMLInputElement | undefined;
    if (native) {
      if (this._trigger()?.nativeElement.contains(event.target as Node)) {
        this.show();
      } else {
        native.focus();
      }
      return true;
    }
    const isTouch = this._platform.isTouchDevice();
    if (isTouch && this._trigger()?.nativeElement.contains(event.target as Node)) {
      this.show();
      return true;
    }
    const handled = this._mask()?.focusFromPointer(event) ?? false;
    if (!this.inline() && !isTouch) {
      this.show();
    }
    return handled;
  }

  /**
   * Shows the calendar popup, or the platform's picker in native mode. Only works if `inline` is `false`.
   */
  public show() {
    if (this.inline()) {
      throw new JigError('calendar', 'cannot open inline calendar');
    }
    if (this.disabled() || this.readonly()) {
      return;
    }
    const native = this._native()?.element.nativeElement as HTMLInputElement | undefined;
    if (native) {
      native.focus();
      try {
        native.showPicker();
      } catch {
        // Without a user gesture the browser refuses; focus is the fallback.
      }
      return;
    }
    const popover = this._popover();
    if (!popover) {
      throw new JigError('calendar', 'popover not found despite inline being false');
    }
    popover.show();
  }

  /**
   * Hides the calendar popup. Only works if `inline` is `false`; does nothing in native mode.
   */
  public hide() {
    if (this.inline()) {
      throw new JigError('calendar', 'cannot close inline calendar');
    }
    if (this.isNative()) {
      return;
    }
    const popover = this._popover();
    if (!popover) {
      throw new JigError('calendar', 'popover not found despite inline being false');
    }
    popover.hide();
  }

  protected onKeyDown(event: KeyboardEvent) {
    const onTrigger = this._trigger()?.nativeElement.contains(event.target as Node);
    if (event.key === 'Enter' || (event.key === ' ' && onTrigger)) {
      this.toggle();
    } else if (event.key === 'ArrowDown' && event.altKey) {
      this.show();
    } else {
      return;
    }
    event.stopPropagation();
    event.preventDefault();
  }

  /** Assistive technology clicks without a pointer; the focus then stays on the button. */
  protected onTriggerClick(event: MouseEvent) {
    if (event.detail !== 0) return;
    event.stopPropagation();
    this.toggle();
  }

  private toggle() {
    if (this._popover()?.open()) this.hide();
    else this.show();
  }

  /** The current (possibly partial) text in the mask field, awaiting blur. */
  private readonly _inputString = signal<string | null>(null);
  private readonly _clearingMaskInput = signal(false);

  // oxlint-disable-next-line no-unused-private-class-members -- kept for its side effect
  private readonly _clearValueWhenMaskBecomesEmpty = effect(() => {
    if (!this._clearingMaskInput() || !this._mask()?.empty()) {
      return;
    }
    this._clearingMaskInput.set(false);
    this.value.set(null);
  });

  protected stringValueChange(newValue: string | null) {
    this._inputString.set(newValue);
    // The mask emits null both while mid-typing and when fully cleared. Only the
    // fully-cleared case should null out the bound value; a partially-typed entry
    // leaves the previous value intact (one-directional sync).
    if (!newValue) {
      if (this._mask()?.empty()) {
        this._clearingMaskInput.set(false);
        this.value.set(null);
      } else {
        this._clearingMaskInput.set(true);
      }
      return;
    }
    this._clearingMaskInput.set(false);
    // The text of the current value says nothing new, and parsing it would drop what the format omits.
    if (newValue === this.valueStr()) {
      return;
    }
    // Typed text only updates the value once the mask is complete, so half-typed input never moves the calendar.
    if (this._mask()?.complete()) {
      this.parseInputString();
    }
  }

  /** Parse the complete mask string into the calendar value. */
  private parseInputString() {
    const raw = this._inputString();
    if (!raw) {
      return;
    }
    // Format-aware parse that clamps an out-of-range day to the month's length
    // (e.g. Feb 31 → Feb 28) instead of rolling over into the next month.
    const parsed = parseDate(raw, this.format());
    if (!parsed) {
      return;
    }
    const date = this.keepHiddenTime(clampToBounds(parsed, this.min(), this.max()));
    if (!isSelectable(date, this.min(), this.max(), this.disabledDates())) {
      this._mask()?.value.set(this.valueStr());
      return;
    }
    // Skip if unchanged — prevents an echo loop when our own valueStr→input
    // write re-emits a (complete) valueChange for the value we just set.
    const current = this.value();
    if (current && current.getTime() === date.getTime()) {
      // The value is unchanged, but the mask may be showing a non-canonical
      // string (e.g. a clamped Feb 31 → Feb 28). Push the canonical text back so
      // the displayed sections match the real value.
      const canonical = formatDate(date, this.format());
      if (canonical !== raw) {
        this._mask()?.value.set(canonical);
      }
      return;
    }
    this.value.set(date);
  }

  /** Copies the time parts the field does not show from the current value onto `date`. */
  private keepHiddenTime(date: Date): Date {
    if (!this.showTime()) {
      date.setHours(this.value()?.getHours() ?? 0);
      date.setMinutes(this.value()?.getMinutes() ?? 0);
      date.setSeconds(this.value()?.getSeconds() ?? 0);
    } else if (!this.showSeconds()) {
      date.setSeconds(this.value()?.getSeconds() ?? 0);
    }
    return date;
  }

  protected nativeValueChange(text: string | null) {
    // Any write to the field here would restart its year section.
    if (isYearHalfTyped(text)) {
      return;
    }
    const parsed = parseNativeDate(text);
    if (!parsed) {
      this.value.set(null);
      return;
    }
    const date = this.keepHiddenTime(clampToBounds(parsed, this.min(), this.max()));
    if (!isSelectable(date, this.min(), this.max(), this.disabledDates())) {
      this._native()?.value.set(this.nativeValue());
      return;
    }
    if (date.getTime() !== this.value()?.getTime()) {
      this.value.set(date);
    }
    const canonical = toNativeDate(date, this._nativeTime());
    if (canonical !== text) {
      this._native()?.value.set(canonical);
    }
  }

  /** Replaces half-typed text with the value that is still set, so the input never shows another one. */
  protected restoreIncompleteInput() {
    const native = this._native();
    if (native && isYearHalfTyped(native.value())) {
      native.value.set(this.nativeValue());
      return;
    }
    const mask = this._mask();
    const value = this.valueStr();
    if (value && mask && !mask.complete()) {
      mask.value.set(value);
    }
  }

  // Popover panel focus lives outside the host, so a plain focusout can't tell a
  // real blur from opening the calendar — mark touched from this popover-aware
  // check instead.
  protected potentiallyBlurred() {
    setTimeout(() => {
      if (this.element.nativeElement.contains(document.activeElement) || this._popover()?.open()) {
        return;
      }
      this.restoreIncompleteInput();
      this.markTouched();
    });
  }
}
