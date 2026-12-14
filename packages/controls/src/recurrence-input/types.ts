/** Weekdays in ISO order, Monday first. */
export const RECURRENCE_WEEKDAYS = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'] as const;
export type RecurrenceWeekday = (typeof RECURRENCE_WEEKDAYS)[number];
export type RecurrenceFrequency = 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type RecurrenceDate = Temporal.PlainDate | Temporal.ZonedDateTime;
export type RecurrenceNth = 1 | 2 | 3 | 4 | -1;
/** Monthly pattern: a day of the month, or the nth (or last, `-1`) weekday of the month. */
export type RecurrenceMonthly =
  | { byMonthDay: number }
  | { weekday: RecurrenceWeekday; nth: RecurrenceNth };
export type RecurrenceEnd = { count: number } | { until: RecurrenceDate };

/** A recurrence rule; without `freq` it describes a single date. */
export type RecurrenceRule = {
  /** First occurrence; a `PlainDate` for all-day rules, a `ZonedDateTime` for timed ones. */
  start: RecurrenceDate;
  /** Repeat unit; omit for a single date. */
  freq?: RecurrenceFrequency;
  /** Repeat every n units. @default 1 */
  interval?: number;
  /** Weekdays to repeat on; weekly only, no duplicates. @default the weekday of start */
  byDay?: readonly RecurrenceWeekday[];
  /** Monthly pattern; monthly only. @default the day of the month of start */
  monthly?: RecurrenceMonthly;
  /** Ends after a number of occurrences or at a date of the same type as start. @default never */
  end?: RecurrenceEnd;
  /** First day of the week. @default 'mo' */
  weekStart?: RecurrenceWeekday;
};

/** @internal */
export const isDateOnly = (date: RecurrenceDate) => date instanceof Temporal.PlainDate;

/** Returns one message per violated invariant; an empty array means the rule is valid. */
export function recurrenceRuleErrors(rule: RecurrenceRule): string[] {
  const errors: string[] = [];
  const { start, freq, interval, byDay, monthly, end, weekStart } = rule;

  if (!freq) {
    if (interval !== undefined || byDay || monthly || end || weekStart) {
      errors.push('interval, byDay, monthly, end and weekStart require freq.');
    }
    return errors;
  }
  if (freq === 'hourly' && isDateOnly(start)) {
    errors.push('hourly frequency requires a start with a time.');
  }
  if (interval !== undefined && !(Number.isInteger(interval) && interval >= 1)) {
    errors.push('interval must be an integer >= 1.');
  }
  if (byDay && freq !== 'weekly') errors.push('byDay requires weekly frequency.');
  if (byDay && new Set(byDay).size !== byDay.length)
    errors.push('byDay must not repeat a weekday.');
  if (monthly && freq !== 'monthly') errors.push('monthly requires monthly frequency.');
  if (monthly && 'byMonthDay' in monthly) {
    const day = monthly.byMonthDay;
    if (!(Number.isInteger(day) && day >= 1 && day <= 31)) {
      errors.push('monthly.byMonthDay must be an integer from 1 to 31.');
    }
  } else if (monthly) {
    if (!RECURRENCE_WEEKDAYS.includes(monthly.weekday)) errors.push('monthly.weekday is invalid.');
    if (![1, 2, 3, 4, -1].includes(monthly.nth)) errors.push('monthly.nth must be 1-4 or -1.');
  }
  if (end && 'count' in end && !(Number.isInteger(end.count) && end.count >= 1)) {
    errors.push('end.count must be an integer >= 1.');
  }
  if (end && 'until' in end && isDateOnly(end.until) !== isDateOnly(start)) {
    errors.push('end.until must be the same type as start.');
  }
  return errors;
}

/** Returns the weekday of a date. */
export function weekdayOf(date: RecurrenceDate): RecurrenceWeekday {
  return RECURRENCE_WEEKDAYS[date.dayOfWeek - 1]!;
}
