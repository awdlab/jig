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
import {
  dayKindName,
  describeRecurrence,
  monthName,
  NTH,
  onPhrase,
  pluralOf,
  weekdayName,
  type RecurrenceTranslate,
} from './describe';
import { expandRecurrence } from './expand';
import {
  applyStart,
  clampMonthDay,
  defaultUntil,
  seedPattern,
  snapToPattern,
  startPattern,
} from './seed';
import {
  isDateOnly,
  MAX_MONTH_DAYS,
  RECURRENCE_WEEKDAYS,
  recurrenceRuleErrors,
  weekdayOf,
  type RecurrenceDate,
  type RecurrenceDayKind,
  type RecurrenceFrequency,
  type RecurrenceNth,
  type RecurrencePattern,
  type RecurrenceRule,
  type RecurrenceWeekday,
} from './types';

import type { JigItem } from '@awdlab/jig/api';

type PatternMode = 'day' | 'nth';
type PatternChoice<P extends RecurrencePattern = RecurrencePattern> = { month: number; pattern: P };
type EndMode = 'never' | 'until' | 'count';
type FrequencyOption = RecurrenceFrequency | 'none';

const toRecurrenceWeekday = (day: WeekDay) => day.slice(0, 2) as RecurrenceWeekday;
const sameDate = (a: RecurrenceDate, b: RecurrenceDate) => String(a) === String(b);
const DEFAULT_COUNT = 10;
const defaultEnd = (mode: EndMode, start: RecurrenceDate): RecurrenceRule['end'] =>
  mode === 'count'
    ? { count: DEFAULT_COUNT }
    : mode === 'until'
      ? { until: defaultUntil(start) }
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

/** Compares rules by content: key-order and default insensitive, Temporal values by string. */
const ruleKey = (rule: RecurrenceRule) =>
  JSON.stringify(canonical(rule), (_, v: unknown) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort())
      : v
  );

/**
 * Edits a {@link RecurrenceRule}: start, frequency, interval, weekdays, pattern and series end,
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
   * The pattern variants offered for monthly and yearly rules: on a day of the month, or on the nth day kind.
   * A single entry hides the picker and is used for every new rule.
   * @default ['day', 'nth']
   */
  public readonly patternModes = input<readonly PatternMode[]>(['day', 'nth']);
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
   * Whether a new value that differs only in `start` is applied like a start picked in the panel, which can
   * change the pattern, `until` and the start itself. Turn it off to show such a value as it is.
   * @default true
   */
  public readonly followStart = input(true, { transform: booleanAttribute });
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
   * The date format of the start and "until" fields, as in `jig-calendar`; timed rules need the time in it.
   * @default 'MM/dd/yyyy', or 'MM/dd/yyyy HH:mm' for timed rules
   */
  public readonly format = input<string | undefined>(undefined);
  /**
   * The locale of dates, times and month and weekday names in the summary, the selects and the preview,
   * e.g. `en-GB-u-hc-h12`; defaults to the active jig language, which the other words always follow.
   */
  public readonly locale = input<string | undefined>(undefined);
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
  // oxlint-disable-next-line no-unused-private-class-members -- kept for its side effect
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
  /** The last value emitted by the panel or received from outside. */
  private _lastSeen: RecurrenceRule | null = null;
  /** The start every snap is measured from: the start last typed in the panel or received from outside. */
  private readonly _anchor = signal<RecurrenceDate | null>(null);
  // oxlint-disable-next-line no-unused-private-class-members -- kept for its side effect
  private readonly _syncAnchor = effect(() => {
    const value = this.value() ?? null;
    untracked(() => {
      const last = this._lastSeen;
      this._lastSeen = value;
      if (value === last || (value && last && ruleKey(value) === ruleKey(last))) return;
      if (
        !value ||
        !last ||
        !this.followStart() ||
        ruleKey({ ...value, start: last.start }) !== ruleKey(last)
      ) {
        this._lastEmitted = null;
        return this._anchor.set(value?.start ?? null);
      }
      // A host start change is applied like a start typed in the panel.
      const next = applyStart(value, value.start, this.anchorOf(value));
      this._anchor.set(value.start);
      if (ruleKey(next) !== ruleKey(value)) this.emit(next);
    });
  });

  private readonly _translate: RecurrenceTranslate = (key, params) =>
    this._i18n.translate(`recurrenceInput_${key}`, params);
  private readonly _language = computed(() => this._i18n.language() || 'en');
  private readonly _locale = computed(() => this.locale() ?? this._language());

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
  protected readonly dateFormat = computed(
    () => this.format() ?? (this.isTimed() ? 'MM/dd/yyyy HH:mm' : 'MM/dd/yyyy')
  );
  protected readonly startDate = computed(() => {
    const rule = this.rule();
    return rule ? toDate(rule.start) : null;
  });
  /** The rule's count, else the count picking "After" would set. */
  protected readonly count = computed(() => {
    const end = this.rule()?.end;
    return end && 'count' in end ? end.count : DEFAULT_COUNT;
  });
  protected readonly timesLabel = computed(() =>
    this.i18n[`recurrenceInput_times_${pluralOf(this.count(), this._language())}`]()
  );
  private readonly _intervalPlural = computed(() =>
    pluralOf(this.rule()?.interval ?? 1, this._language())
  );
  /** The word before the interval, agreeing with the interval and the unit. */
  protected readonly everyLabel = computed(() => {
    const freq = this.rule()?.freq;
    return freq ? this.i18n[`recurrenceInput_everyLabel_${this._intervalPlural()}_${freq}`]() : '';
  });
  /** The rule's end date, else the date picking "On" would set. */
  protected readonly untilDate = computed(() => {
    const rule = this.rule();
    if (!rule) return null;
    const end = rule.end;
    return toDate(end && 'until' in end ? end.until : defaultUntil(rule.start));
  });

  protected readonly frequencyOptions = computed<JigItem<unknown, FrequencyOption>[]>(() => {
    const freq = this.rule()?.freq;
    const allowed = this.frequencies();
    const plural = this._intervalPlural();
    const units = freq && !allowed.includes(freq) ? [...allowed, freq] : allowed;
    return [
      { label: this.i18n.recurrenceInput_doesNotRepeat, value: 'none' },
      ...units.map(unit => ({
        label: this.i18n[`recurrenceInput_unit_${plural}_${unit}`],
        value: unit,
        disabled: unit === 'hourly' && !this.isTimed(),
      })),
    ];
  });
  private readonly _weekOrder = computed(() => {
    const first = WEEK_DAYS.indexOf(this.firstDayOfWeek());
    return [...WEEK_DAYS.slice(first), ...WEEK_DAYS.slice(0, first)];
  });
  protected readonly weekdays = computed(() => {
    const rule = this.rule();
    const active = rule ? (rule.byDay ?? [weekdayOf(rule.start)]) : [];
    return this._weekOrder().map(name => {
      const day = toRecurrenceWeekday(name);
      return {
        day,
        label: this.i18n[`calendar_weekdaysShort_${name}`](),
        name: weekdayName(day, this._language(), 'long'),
        active: active.includes(day),
        last: active.length === 1 && active[0] === day,
      };
    });
  });

  protected readonly patternMode = computed<PatternMode>(() => {
    const pattern = this.rule()?.pattern;
    return pattern && 'nth' in pattern ? 'nth' : 'day';
  });
  protected readonly patternOptions = computed(() =>
    withStored(this.patternModes(), this.patternMode())
  );
  protected readonly showPatternPicker = computed(
    () => this.patternModes().length > 1 || !this.patternModes().includes(this.patternMode())
  );
  protected readonly patternFreq = computed(() => {
    const freq = this.rule()?.freq;
    return freq === 'monthly' || freq === 'yearly' ? freq : null;
  });
  /** The checked choice shows the rule's pattern, the other one the anchor's suggestion. */
  protected readonly patternChoices = computed(() => {
    const rule = this.rule();
    const freq = this.patternFreq();
    if (!rule || !freq) return null;
    const { start, pattern: own } = rule;
    const anchor = this.anchorOf(rule);
    const monthOf = (mode: PatternMode) =>
      mode === this.patternMode() ? (rule.month ?? anchor.month) : anchor.month;
    const day: PatternChoice<{ byMonthDay: number }> = {
      month: monthOf('day'),
      pattern: own && 'byMonthDay' in own ? own : startPattern(anchor, 'day'),
    };
    const nth: PatternChoice<{ nth: RecurrenceNth; day: RecurrenceDayKind }> = {
      month: monthOf('nth'),
      pattern: own && 'nth' in own ? own : startPattern(anchor, 'nth'),
    };
    const phrase = ({ month, pattern }: PatternChoice) =>
      onPhrase(
        { start, freq, pattern, month: freq === 'yearly' ? month : undefined },
        this._translate,
        this._locale()
      ) ?? '';
    return { day: { ...day, phrase: phrase(day) }, nth: { ...nth, phrase: phrase(nth) } };
  });
  /** The visible word leading each pattern choice, contained in the choice's phrase. */
  protected readonly patternWords = computed(() => {
    const freq = this.patternFreq();
    const lastDay = this.patternChoices()?.day.pattern.byMonthDay === -1;
    return {
      day:
        freq !== 'monthly'
          ? this.i18n.recurrenceInput_on()
          : lastDay
            ? this.i18n.recurrenceInput_the()
            : this.i18n.recurrenceInput_day(),
      nth: this.i18n.recurrenceInput_the(),
    };
  });
  /** The pattern choices on screen, in a fixed order so radios and field rows line up. */
  protected readonly patternRows = computed(() => {
    const shown = this.showPatternPicker() ? this.patternOptions() : [this.patternMode()];
    return (['day', 'nth'] as const).filter(mode => shown.includes(mode));
  });

  protected readonly monthDayOptions = computed<JigItem<unknown, number>[]>(() => {
    const month = this.patternChoices()?.day.month ?? 1;
    const max = this.patternFreq() === 'yearly' ? (MAX_MONTH_DAYS[month - 1] ?? 31) : 31;
    return [
      ...Array.from({ length: max }, (_, i) => ({ label: String(i + 1), value: i + 1 })),
      { label: this.i18n.recurrenceInput_lastDay, value: -1 },
    ];
  });
  protected readonly nthOptions = computed<JigItem<unknown, RecurrenceNth>[]>(() =>
    ([1, 2, 3, 4, -1] as const).map(nth => ({
      label: this.i18n[`recurrenceInput_nth_${NTH[nth]}`],
      value: nth,
    }))
  );
  protected readonly dayKindOptions = computed<JigItem<unknown, RecurrenceDayKind>[]>(() =>
    [...this._weekOrder().map(toRecurrenceWeekday), 'weekday' as const, 'weekendDay' as const].map(
      day => ({
        label: dayKindName(day, this._translate, this._locale()),
        value: day,
      })
    )
  );
  protected readonly monthOptions = computed<JigItem<unknown, number>[]>(() =>
    Array.from({ length: 12 }, (_, i) => ({
      label: monthName(i + 1, this._locale()),
      value: i + 1,
    }))
  );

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
    const dates = expandRecurrence(rule, { from, to }, count);
    const year = dates.some(date => date.year !== now.year) ? ({ year: 'numeric' } as const) : {};
    const format = { weekday: 'short', ...year, month: 'short', day: 'numeric', ...time } as const;
    return dates.map(date => date.toLocaleString(this._locale(), format));
  });

  /** Focuses the field and opens the popover; inline, the panel's own controls handle their clicks. */
  public override focusFromPointer(_event: MouseEvent): boolean {
    if (this.inline()) return true;
    if (this.disabled()) return false;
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
    this._lastSeen = this._lastEmitted;
    this.value.set(this._lastEmitted);
  }

  private anchorOf(rule: RecurrenceRule): RecurrenceDate {
    return this._anchor() ?? rule.start;
  }

  private emitSnapped(rule: RecurrenceRule) {
    this.emit(snapToPattern(rule, this.anchorOf(rule)));
  }

  private defaultStart(): RecurrenceDate {
    return this.timed()
      ? Temporal.Now.zonedDateTimeISO().round({ smallestUnit: 'hour', roundingMode: 'ceil' })
      : Temporal.Now.plainDateISO();
  }

  /** Refills a calendar the user left empty, since the rule always keeps its date. */
  protected refillOnBlur(calendar: JigCalendar, date: Date | null) {
    setTimeout(() => {
      if (calendar.value() || calendar.element.nativeElement.contains(document.activeElement)) {
        return;
      }
      calendar.value.set(date);
    });
  }

  protected setStart(date: Date | null) {
    const rule = this.rule();
    if (!date) return;
    const start = fromDate(
      date,
      rule?.start ?? (this.timed() ? { timeZone: Temporal.Now.timeZoneId() } : 'date')
    );
    if (!rule) {
      this._anchor.set(start);
      return this.emit({ start });
    }
    const anchor = this.anchorOf(rule);
    this._anchor.set(start);
    if (sameDate(start, rule.start)) return;
    this.emit(applyStart(rule, start, anchor));
  }

  protected setFrequency(freq: FrequencyOption | null) {
    const rule = this.rule();
    if (!freq || freq === (rule?.freq ?? 'none')) return;
    const start = rule ? this.anchorOf(rule) : this.defaultStart();
    if (!rule) this._anchor.set(start);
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
    const { byDay, pattern, month, ...rest } = base;
    const seeded =
      base.freq === freq
        ? { byDay, pattern, month }
        : seedPattern(freq, start, this.patternModes()[0] ?? 'day');
    const [onlyEnd] = this.endModes().length === 1 ? this.endModes() : [];
    const end = rest.end ?? (onlyEnd && defaultEnd(onlyEnd, start));
    this.emitSnapped({ ...rest, ...seeded, start, freq, end });
  }

  /** Rounds to an integer >= 1; an empty input keeps `previous`. */
  private wholeNumber(n: number | null, previous: number): number {
    return n == null ? previous : Math.max(1, Math.round(n));
  }

  protected setInterval(n: number | null, input: JigNumberInput) {
    const rule = this.rule();
    if (!rule?.freq) return;
    const interval = this.wholeNumber(n, rule.interval ?? 1);
    if (interval !== (rule.interval ?? 1)) this.emitSnapped({ ...rule, interval });
    // Written back after emitting, so the re-entrant valueChange already sees the new rule.
    if (interval !== n) input.value.set(interval);
  }

  protected toggleWeekday(day: RecurrenceWeekday, on: boolean) {
    const rule = this.rule();
    if (!rule) return;
    const days = rule.byDay ?? [weekdayOf(rule.start)];
    const byDay = RECURRENCE_WEEKDAYS.filter(d => (d === day ? on : days.includes(d)));
    if (byDay.length) this.emitSnapped({ ...rule, byDay });
  }

  protected setPatternMode(mode: PatternMode) {
    const rule = this.rule();
    const freq = this.patternFreq();
    if (!rule || !freq || mode === this.patternMode()) return;
    this.emitSnapped({ ...rule, ...seedPattern(freq, this.anchorOf(rule), mode) });
  }

  private emitPattern(edit: (choice: PatternChoice) => Partial<PatternChoice>) {
    const rule = this.rule();
    const current = this.patternChoices()?.[this.patternMode()];
    if (!rule || !current) return;
    const { month, pattern } = { ...current, ...edit(current) };
    this.emitSnapped({ ...rule, pattern, month: rule.freq === 'yearly' ? month : undefined });
  }

  protected setMonthDay(byMonthDay: number | null) {
    if (byMonthDay != null) this.emitPattern(() => ({ pattern: { byMonthDay } }));
  }

  protected setNth(nth: RecurrenceNth | null) {
    if (nth == null) return;
    this.emitPattern(({ pattern }) => ('nth' in pattern ? { pattern: { ...pattern, nth } } : {}));
  }

  protected setDayKind(day: RecurrenceDayKind | null) {
    if (day == null) return;
    this.emitPattern(({ pattern }) => ('nth' in pattern ? { pattern: { ...pattern, day } } : {}));
  }

  protected setMonth(month: number | null) {
    if (month == null) return;
    this.emitPattern(({ pattern }) => ({ month, pattern: clampMonthDay(pattern, month) }));
  }

  protected setEndMode(mode: EndMode) {
    const rule = this.rule();
    if (!rule || mode === this.endMode()) return;
    this.emit({ ...rule, end: defaultEnd(mode, rule.start) });
  }

  protected setCount(n: number | null, input: JigNumberInput) {
    const rule = this.rule();
    if (!rule || this.endMode() !== 'count') return;
    const previous = this.count();
    const count = this.wholeNumber(n, previous);
    if (count !== previous) this.emit({ ...rule, end: { count } });
    // Written back after emitting, so the re-entrant valueChange already sees the new rule.
    if (count !== n) input.value.set(count);
  }

  protected setUntil(date: Date | null) {
    const rule = this.rule();
    if (!rule || !date || this.endMode() !== 'until') return;
    const until = fromDate(date, rule.start);
    if (rule.end && 'until' in rule.end && sameDate(rule.end.until, until)) return;
    this.emit({ ...rule, end: { until } });
  }
}
