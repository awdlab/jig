/** Weekdays in ISO order, Monday first. */
export const RECURRENCE_WEEKDAYS = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'] as const;
export type RecurrenceWeekday = (typeof RECURRENCE_WEEKDAYS)[number];
export type RecurrenceFrequency = 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type RecurrenceDate = Temporal.PlainDate | Temporal.ZonedDateTime;
export type RecurrenceNth = 1 | 2 | 3 | 4 | -1;
/** A weekday, any Monday to Friday (`weekday`) or any Saturday or Sunday (`weekendDay`). */
export type RecurrenceDayKind = RecurrenceWeekday | 'weekday' | 'weekendDay';
/** Monthly/yearly pattern: a day of the month (`-1` is the last), or the nth (or last, `-1`) day of a kind. */
export type RecurrencePattern =
  | { byMonthDay: number }
  | { nth: RecurrenceNth; day: RecurrenceDayKind };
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
  /** Day pattern; monthly and yearly only. @default the day of the month of start */
  pattern?: RecurrencePattern;
  /** Month of the year, 1 to 12; yearly only. @default the month of start */
  month?: number;
  /** Ends after a number of occurrences or at a date of the same type as start. @default never */
  end?: RecurrenceEnd;
  /** First day of the week. @default 'mo' */
  weekStart?: RecurrenceWeekday;
};

const DAY_KINDS: readonly string[] = [...RECURRENCE_WEEKDAYS, 'weekday', 'weekendDay'];
/** @internal The longest length of each month, leap years included. */
export const MAX_MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** @internal */
export const isDateOnly = (date: RecurrenceDate) => date instanceof Temporal.PlainDate;

/** Returns one message per violated invariant; an empty array means the rule is valid. */
export function recurrenceRuleErrors(rule: RecurrenceRule): string[] {
  const errors: string[] = [];
  const { start, freq, interval, byDay, pattern, month, end, weekStart } = rule;

  if (!freq) {
    if (interval !== undefined || byDay || pattern || month !== undefined || end || weekStart) {
      errors.push('interval, byDay, pattern, month, end and weekStart require freq.');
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
  if (pattern && freq !== 'monthly' && freq !== 'yearly') {
    errors.push('pattern requires monthly or yearly frequency.');
  }
  if (month !== undefined && freq !== 'yearly') errors.push('month requires yearly frequency.');
  if (month !== undefined && !(Number.isInteger(month) && month >= 1 && month <= 12)) {
    errors.push('month must be an integer from 1 to 12.');
  }
  const effectiveMonth = month !== undefined && Number.isInteger(month) ? month : start.month;
  if (pattern && 'byMonthDay' in pattern) {
    const day = pattern.byMonthDay;
    if (!(day === -1 || (Number.isInteger(day) && day >= 1 && day <= 31))) {
      errors.push('pattern.byMonthDay must be an integer from 1 to 31, or -1.');
    } else if (freq === 'yearly' && day > (MAX_MONTH_DAYS[effectiveMonth - 1] ?? 31)) {
      errors.push('pattern.byMonthDay does not exist in the month.');
    }
  } else if (pattern) {
    if (!DAY_KINDS.includes(pattern.day)) errors.push('pattern.day is invalid.');
    if (![1, 2, 3, 4, -1].includes(pattern.nth)) errors.push('pattern.nth must be 1-4 or -1.');
  } else if (freq === 'yearly' && start.day > (MAX_MONTH_DAYS[effectiveMonth - 1] ?? 31)) {
    errors.push('the day of start does not exist in month.');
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
