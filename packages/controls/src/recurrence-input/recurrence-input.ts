import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { JigPt, provideSelf, ValueControlBase } from '@awdlab/jig/base';
import { JigButtonGroup } from '@awdlab/jig/button-group';
import { JigCalendar, WEEK_DAYS, type WeekDay } from '@awdlab/jig/calendar';
import { I18n } from '@awdlab/jig/i18n';
import { JigIcon } from '@awdlab/jig/icon';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigNumberInput } from '@awdlab/jig/number-input';
import { JigPopover } from '@awdlab/jig/popover';
import { JigRadio, JigRadioGroup } from '@awdlab/jig/radio';
import { JigSelect } from '@awdlab/jig/select';
import { JigToggleButton } from '@awdlab/jig/toggle-button';
import { JigError } from '@awdlab/jig/utils';
import { recurrenceInputControlTemplate } from '@awdlab/jig-themes/templates/recurrence-input';

import { fromDate, toDate } from './date-bridge';
import { describeRecurrence, onPhrase, weekdayName, type RecurrenceTranslate } from './describe';
import { expandRecurrence } from './expand';
import { reseedOnStartChange, seedPattern } from './seed';
import {
  isDateOnly,
  RECURRENCE_WEEKDAYS,
  recurrenceRuleErrors,
  weekdayOf,
  type RecurrenceDate,
  type RecurrenceFrequency,
  type RecurrenceRule,
  type RecurrenceWeekday,
} from './types';

import type { JigItem } from '@awdlab/jig/api';

type MonthlyMode = 'day' | 'weekday';
type EndMode = 'never' | 'until' | 'count';
type FrequencyOption = RecurrenceFrequency | 'none';

const toRecurrenceWeekday = (day: WeekDay) => day.slice(0, 2) as RecurrenceWeekday;
const sameDate = (a: RecurrenceDate, b: RecurrenceDate) => String(a) === String(b);
const defaultEnd = (mode: EndMode, start: RecurrenceDate): RecurrenceRule['end'] =>
  mode === 'count'
    ? { count: 10 }
    : mode === 'until'
      ? { until: start.add({ months: 1 }) }
      : undefined;

const withStored = <T>(allowed: readonly T[], stored: T) =>
  allowed.includes(stored) ? allowed : [...allowed, stored];

/** Drops undefined fields and the defaults `interval: 1` / `weekStart: 'mo'`. */
function canonical(rule: RecurrenceRule): RecurrenceRule {
  return Object.fromEntries(
    Object.entries(rule).filter(
      ([key, v]) =>
        v !== undefined && !(key === 'interval' && v === 1) && !(key === 'weekStart' && v === 'mo')
    )
  ) as RecurrenceRule;
}

/**
 * Edits a {@link RecurrenceRule}: start, frequency, interval, weekdays, monthly variant and series end,
 * with a preview of the next occurrences.
 *
 * @category control
 */
@Component({
  selector: 'jig-recurrence-input',
  templateUrl: './recurrence-input.html',
  imports: [
    NgTemplateOutlet,
    JigPt,
    JigButtonGroup,
    JigCalendar,
    JigIcon,
    JigInputField,
    JigNumberInput,
    JigPopover,
    JigRadio,
    JigRadioGroup,
    JigSelect,
    JigToggleButton,
  ],
  providers: [provideSelf(JigRecurrenceInput)],
  host: {
    '[attr.aria-invalid]': 'invalidState() ? "true" : null',
  },
})
export class JigRecurrenceInput extends ValueControlBase<'recurrenceInput', RecurrenceRule | null> {
  /**
   * Shows the panel inline instead of a field with a popover.
   * @default false
   */
  public readonly inline = input(false, { transform: booleanAttribute });
  /**
   * The units offered in the unit select, after "Does not repeat". A stored `freq` outside the list is
   * still shown.
   * @default ['daily', 'weekly', 'monthly', 'yearly']
   */
  public readonly frequencies = input<readonly RecurrenceFrequency[]>([
    'daily',
    'weekly',
    'monthly',
    'yearly',
  ]);
  /**
   * The monthly variants offered: on a day of the month, or on the nth weekday. A single entry hides the
   * picker and is used for every new monthly rule.
   * @default ['day', 'weekday']
   */
  public readonly monthlyModes = input<readonly MonthlyMode[]>(['day', 'weekday']);
  /**
   * The series ends offered; a single entry hides the picker and is seeded into every new rule.
   * @default ['never', 'until', 'count']
   */
  public readonly endModes = input<readonly EndMode[]>(['never', 'until', 'count']);
  /**
   * Hides the start row, for hosts that own the start date themselves.
   * @default false
   */
  public readonly hideStart = input(false, { transform: booleanAttribute });
  /**
   * Whether a rule created from `null` starts with a time ({@link RecurrenceDate} `ZonedDateTime`). Once a
   * value exists, the type of its `start` wins.
   * @default false
   */
  public readonly timed = input(false, { transform: booleanAttribute });
  /**
   * The first weekday in the weekday picker; new rules also take it as their `weekStart`.
   * @default monday
   */
  public readonly firstDayOfWeek = input<WeekDay>('monday');
  /**
   * How many upcoming occurrences the preview lists; `0` hides the preview.
   * @default 3
   */
  public readonly previewCount = input(3);

  private readonly _i18n = inject(I18n);
  protected readonly i18n = this._i18n.translations;
  protected readonly theme = this.injectThemeTemplate(recurrenceInputControlTemplate, {
    root: true,
    invalid: () => this.invalidState(),
  });

  private readonly _popover = viewChild(JigPopover);
  private readonly _field = viewChild('field', { read: ElementRef<HTMLElement> });
  private readonly _inputField = inject(JigInputField, { optional: true });
  private readonly _hideWhenDisabled = effect(() => {
    if (this.disabled() && !this.inline()) untracked(() => this._popover()?.hide());
  });
  public override readonly isFieldControl = true;
  public override readonly empty = computed(() => this.value() == null);
  protected get anchorElement(): HTMLElement {
    return (
      (this.element.nativeElement.closest('jig-input-field') as HTMLElement | null) ??
      this.element.nativeElement
    );
  }

  /** Pattern fields cleared by "Does not repeat", restored on the next frequency pick. */
  private readonly _remembered = signal<Omit<RecurrenceRule, 'start'> | null>(null);
  private _lastEmitted: RecurrenceRule | null = null;

  private readonly _translate: RecurrenceTranslate = (key, params) =>
    this._i18n.translate(`recurrenceInput_${key}`, params);
  private readonly _locale = computed(() => this._i18n.language() || 'en');

  protected readonly rule = computed(() => this.value() ?? null);
  protected readonly summary = computed(() => {
    const rule = this.rule();
    return rule ? describeRecurrence(rule, this._translate, this._locale()) : '';
  });
  /** The panel's name: the control's own label, else the wrapping field's. */
  protected readonly panelLabel = computed(() => this.label() ?? this._inputField?.label() ?? null);
  /** Names the field by its label, then the summary, so the visible text is part of the name. */
  protected readonly fieldLabelledBy = computed(() =>
    [this.labelledBy(), this.label() && this.inputId(), `${this.inputId()}_summary`]
      .filter(Boolean)
      .join(' ')
  );
  protected readonly isTimed = computed(() => {
    const rule = this.rule();
    return rule ? !isDateOnly(rule.start) : this.timed();
  });
  protected readonly dateFormat = computed(() =>
    this.isTimed() ? 'MM/dd/yyyy HH:mm' : 'MM/dd/yyyy'
  );
  protected readonly startDate = computed(() => {
    const rule = this.rule();
    return rule ? toDate(rule.start) : null;
  });
  protected readonly count = computed(() => {
    const end = this.rule()?.end;
    return end && 'count' in end ? end.count : null;
  });
  protected readonly untilDate = computed(() => {
    const end = this.rule()?.end;
    return end && 'until' in end ? toDate(end.until) : null;
  });

  protected readonly frequencyOptions = computed<JigItem<unknown, FrequencyOption>[]>(() => {
    const freq = this.rule()?.freq;
    const allowed = this.frequencies();
    const units = freq && !allowed.includes(freq) ? [...allowed, freq] : allowed;
    return [
      { label: this.i18n.recurrenceInput_doesNotRepeat, value: 'none' },
      ...units.map(unit => ({
        label: this.i18n[`recurrenceInput_unit_${unit}`],
        value: unit,
        disabled: unit === 'hourly' && !this.isTimed(),
      })),
    ];
  });
  protected readonly weekdays = computed(() => {
    const first = WEEK_DAYS.indexOf(this.firstDayOfWeek());
    const rule = this.rule();
    const active = rule ? (rule.byDay ?? [weekdayOf(rule.start)]) : [];
    return [...WEEK_DAYS.slice(first), ...WEEK_DAYS.slice(0, first)].map(name => {
      const day = toRecurrenceWeekday(name);
      return {
        day,
        label: this.i18n[`calendar_weekdaysShort_${name}`](),
        name: weekdayName(day, this._locale(), 'long'),
        active: active.includes(day),
        last: active.length === 1 && active[0] === day,
      };
    });
  });

  protected readonly monthlyMode = computed<MonthlyMode>(() => {
    const monthly = this.rule()?.monthly;
    return monthly && 'nth' in monthly ? 'weekday' : 'day';
  });
  protected readonly monthlyOptions = computed(() =>
    withStored(this.monthlyModes(), this.monthlyMode())
  );
  protected readonly showMonthlyPicker = computed(
    () => this.monthlyModes().length > 1 || !this.monthlyModes().includes(this.monthlyMode())
  );
  protected readonly monthlyLabels = computed(() => {
    const rule = this.rule();
    if (!rule) return { day: '', weekday: '' };
    const label = (mode: MonthlyMode) => {
      const monthly =
        this.monthlyMode() === mode
          ? rule.monthly
          : seedPattern('monthly', rule.start, mode).monthly;
      return onPhrase(
        { start: rule.start, freq: 'monthly', monthly },
        this._translate,
        this._locale()
      );
    };
    return { day: label('day'), weekday: label('weekday') };
  });

  protected readonly endMode = computed<EndMode>(() => {
    const end = this.rule()?.end;
    return end ? ('count' in end ? 'count' : 'until') : 'never';
  });
  protected readonly endOptions = computed(() => withStored(this.endModes(), this.endMode()));
  protected readonly showEndPicker = computed(
    () => this.endModes().length > 1 || !this.endModes().includes(this.endMode())
  );

  protected readonly preview = computed(() => {
    const rule = this.rule();
    const count = this.previewCount();
    if (!rule?.freq || count <= 0 || recurrenceRuleErrors(rule).length) return [];
    const { start } = rule;
    const now: RecurrenceDate =
      start instanceof Temporal.PlainDate
        ? Temporal.Now.plainDateISO()
        : Temporal.Now.zonedDateTimeISO(start.timeZoneId);
    const startIsPast =
      start instanceof Temporal.PlainDate
        ? Temporal.PlainDate.compare(start, now as Temporal.PlainDate) < 0
        : Temporal.ZonedDateTime.compare(start, now as Temporal.ZonedDateTime) < 0;
    const from = startIsPast ? now : start;
    const to = from.add({ years: 100 });
    const time = isDateOnly(rule.start) ? {} : ({ hour: 'numeric', minute: '2-digit' } as const);
    const format = { weekday: 'short', month: 'short', day: 'numeric', ...time } as const;
    return expandRecurrence(rule, { from, to }, count).map(date =>
      date.toLocaleString(this._locale(), format)
    );
  });

  /** Focuses the field and opens the popover; a wrapping `jig-input-field` delegates its clicks here. */
  public override focusFromPointer(_event: MouseEvent): boolean {
    if (this.inline() || this.disabled()) return false;
    this._field()?.nativeElement.focus();
    this.show();
    return true;
  }

  /** Opens the popover; does nothing while disabled or readonly. Throws when {@link inline}. */
  public show() {
    if (this.inline()) {
      throw new JigError('recurrenceInput', 'cannot open inline recurrence input');
    }
    if (this.disabled() || this.readonly()) return;
    this._popover()?.show();
  }

  /** Closes the popover. Throws when {@link inline}. */
  public hide() {
    if (this.inline()) {
      throw new JigError('recurrenceInput', 'cannot close inline recurrence input');
    }
    this._popover()?.hide();
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    if (this._popover()?.open()) this.hide();
    else this.show();
  }

  /** Marks touched once focus has left both the field and the popover. */
  protected potentiallyBlurred() {
    setTimeout(() => {
      if (this.element.nativeElement.contains(document.activeElement) || this._popover()?.open()) {
        return;
      }
      this.markTouched();
    });
  }

  private emit(rule: RecurrenceRule) {
    this._lastEmitted = canonical(rule);
    this.value.set(this._lastEmitted);
  }

  private defaultStart(): RecurrenceDate {
    return this.timed()
      ? Temporal.Now.zonedDateTimeISO().round({ smallestUnit: 'hour', roundingMode: 'ceil' })
      : Temporal.Now.plainDateISO();
  }

  protected setStart(date: Date | null) {
    const rule = this.rule();
    if (!date) return;
    const start = fromDate(
      date,
      rule?.start ?? (this.timed() ? { timeZone: Temporal.Now.timeZoneId() } : 'date')
    );
    if (!rule) return this.emit({ start });
    if (sameDate(start, rule.start)) return;
    this.emit(reseedOnStartChange({ ...rule, start }, rule.start));
  }

  protected setFrequency(freq: FrequencyOption | null) {
    const rule = this.rule();
    if (!freq || freq === (rule?.freq ?? 'none')) return;
    const start = rule?.start ?? this.defaultStart();
    if (freq === 'none') {
      if (rule) {
        const { start: _, ...pattern } = rule;
        this._remembered.set(pattern);
      }
      return this.emit({ start });
    }
    const weekStart = toRecurrenceWeekday(this.firstDayOfWeek());
    const remembered = rule === this._lastEmitted ? this._remembered() : null;
    const base: Omit<RecurrenceRule, 'start'> = rule?.freq ? rule : (remembered ?? { weekStart });
    this._remembered.set(null);
    const { byDay, monthly, ...rest } = base;
    const pattern =
      base.freq === freq
        ? { byDay, monthly }
        : seedPattern(freq, start, this.monthlyModes()[0] ?? 'day');
    const [onlyEnd] = this.endModes().length === 1 ? this.endModes() : [];
    const end = rest.end ?? (onlyEnd && defaultEnd(onlyEnd, start));
    this.emit({ ...rest, ...pattern, start, freq, end });
  }

  /** Rounds to an integer >= 1; an empty input keeps `previous`. */
  private wholeNumber(n: number | null, previous: number): number {
    return n == null ? previous : Math.max(1, Math.round(n));
  }

  protected setInterval(n: number | null, input: JigNumberInput) {
    const rule = this.rule();
    if (!rule?.freq) return;
    const interval = this.wholeNumber(n, rule.interval ?? 1);
    if (interval !== (rule.interval ?? 1)) this.emit({ ...rule, interval });
    // Written back after emitting, so the re-entrant valueChange already sees the new rule.
    if (interval !== n) input.value.set(interval);
  }

  protected toggleWeekday(day: RecurrenceWeekday, on: boolean) {
    const rule = this.rule();
    if (!rule) return;
    const days = rule.byDay ?? [weekdayOf(rule.start)];
    const byDay = RECURRENCE_WEEKDAYS.filter(d => (d === day ? on : days.includes(d)));
    if (byDay.length) this.emit({ ...rule, byDay });
  }

  protected setMonthlyMode(mode: MonthlyMode) {
    const rule = this.rule();
    if (!rule || mode === this.monthlyMode()) return;
    this.emit({ ...rule, ...seedPattern('monthly', rule.start, mode) });
  }

  protected setEndMode(mode: EndMode) {
    const rule = this.rule();
    if (!rule || mode === this.endMode()) return;
    this.emit({ ...rule, end: defaultEnd(mode, rule.start) });
  }

  protected setCount(n: number | null, input: JigNumberInput) {
    const rule = this.rule();
    const previous = this.count();
    if (!rule || previous == null) return;
    const count = this.wholeNumber(n, previous);
    if (count !== previous) this.emit({ ...rule, end: { count } });
    // Written back after emitting, so the re-entrant valueChange already sees the new rule.
    if (count !== n) input.value.set(count);
  }

  protected setUntil(date: Date | null) {
    const rule = this.rule();
    if (!rule || !date) return;
    const until = fromDate(date, rule.start);
    if (rule.end && 'until' in rule.end && sameDate(rule.end.until, until)) return;
    this.emit({ ...rule, end: { until } });
  }
}
