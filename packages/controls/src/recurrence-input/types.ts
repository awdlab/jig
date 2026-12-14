export const RECURRENCE_WEEKDAYS = ['mo', 'tu', 'we', 'th', 'fr', 'sa', 'su'] as const;
export type RecurrenceWeekday = (typeof RECURRENCE_WEEKDAYS)[number];
export type RecurrenceFrequency = 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type RecurrenceDate = Temporal.PlainDate | Temporal.ZonedDateTime;
export type RecurrenceNth = 1 | 2 | 3 | 4 | -1;
export type RecurrenceMonthly =
  | { byMonthDay: number }
  | { weekday: RecurrenceWeekday; nth: RecurrenceNth };
export type RecurrenceEnd = { count: number } | { until: RecurrenceDate };

/** A recurrence rule; without `freq` it describes a single date. */
export type RecurrenceRule = {
  start: RecurrenceDate;
  freq?: RecurrenceFrequency;
  interval?: number;
  byDay?: readonly RecurrenceWeekday[];
  monthly?: RecurrenceMonthly;
  end?: RecurrenceEnd;
  weekStart?: RecurrenceWeekday;
};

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
  if (monthly && freq !== 'monthly') errors.push('monthly requires monthly frequency.');
  if (end && 'count' in end && !(Number.isInteger(end.count) && end.count >= 1)) {
    errors.push('end.count must be an integer >= 1.');
  }
  if (end && 'until' in end && isDateOnly(end.until) !== isDateOnly(start)) {
    errors.push('end.until must be the same type as start.');
  }
  return errors;
}

export function weekdayOf(date: RecurrenceDate): RecurrenceWeekday {
  return RECURRENCE_WEEKDAYS[date.dayOfWeek - 1]!;
}
