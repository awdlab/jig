import { JigError } from '@awdlab/jig/utils';

import { RECURRENCE_WEEKDAYS, recurrenceRuleErrors, weekdayOf } from './types';
import type { RecurrenceDate, RecurrenceRule, RecurrenceWeekday } from './types';

/** `from` inclusive, `to` exclusive; same Temporal type as `rule.start`, else JigError. */
export type RecurrenceRange = { from: RecurrenceDate; to: RecurrenceDate };

const UNITS = {
  hourly: 'hours',
  daily: 'days',
  weekly: 'weeks',
  monthly: 'months',
  yearly: 'years',
} as const;
const MAX_PERIODS = 10_000;

const isDate = (d: RecurrenceDate): d is Temporal.PlainDate => d instanceof Temporal.PlainDate;
const compare = (a: RecurrenceDate, b: RecurrenceDate) =>
  isDate(a)
    ? Temporal.PlainDate.compare(a, b as Temporal.PlainDate)
    : Temporal.ZonedDateTime.compare(a, b as Temporal.ZonedDateTime);
const dayIndex = (w: RecurrenceWeekday) => RECURRENCE_WEEKDAYS.indexOf(w) + 1;

/** Lists the occurrences of `rule` inside `range`, in order, at most `limit` of them. */
export function expandRecurrence(
  rule: RecurrenceRule,
  range: RecurrenceRange,
  limit = Infinity
): RecurrenceDate[] {
  const errors = recurrenceRuleErrors(rule);
  if (errors.length) throw new JigError('recurrenceInput', 'Invalid recurrence rule.', errors);
  const { start, freq, interval = 1, end } = rule;
  if (isDate(range.from) !== isDate(start) || isDate(range.to) !== isDate(start)) {
    throw new JigError('recurrenceInput', 'range must be the same type as rule.start.', range);
  }

  const inZone = (d: RecurrenceDate) =>
    isDate(d) ? d : d.withTimeZone((start as Temporal.ZonedDateTime).timeZoneId);
  const from = inZone(range.from);
  const to = inZone(range.to);

  const result: RecurrenceDate[] = [];
  let seen = 0;
  /** Returns false once the expansion is done. */
  const emit = (date: RecurrenceDate) => {
    if (date !== start && end && 'until' in end && compare(date, end.until) > 0) return false;
    if (compare(date, to) >= 0) return false;
    if (compare(date, from) >= 0) result.push(date);
    seen++;
    return !(end && 'count' in end && seen >= end.count) && result.length < limit;
  };

  if (limit < 1 || !emit(start) || !freq) return result;

  const weekStart = dayIndex(rule.weekStart ?? 'mo');
  let first: RecurrenceDate = start;
  if (freq === 'weekly') first = start.subtract({ days: (start.dayOfWeek - weekStart + 7) % 7 });
  if (freq === 'monthly' || freq === 'yearly') first = start.with({ day: 1 });
  const offsets = (rule.byDay ?? [weekdayOf(start)])
    .map(w => (dayIndex(w) - weekStart + 7) % 7)
    .sort((a, b) => a - b);
  const pattern = rule.pattern ?? { byMonthDay: start.day };

  const candidates = (period: RecurrenceDate): RecurrenceDate[] => {
    if (freq === 'weekly') return offsets.map(days => period.add({ days }));
    if (freq !== 'monthly' && freq !== 'yearly') return [period];
    if ('byMonthDay' in pattern) {
      return pattern.byMonthDay <= period.daysInMonth
        ? [period.with({ day: pattern.byMonthDay })]
        : [];
    }
    const target = dayIndex(pattern.day as RecurrenceWeekday);
    const day =
      pattern.nth > 0
        ? 1 + ((target - period.dayOfWeek + 7) % 7) + (pattern.nth - 1) * 7
        : period.daysInMonth -
          ((period.with({ day: period.daysInMonth }).dayOfWeek - target + 7) % 7);
    return [period.with({ day })];
  };

  const unit = UNITS[freq];
  let skip = 0;
  if (!(end && 'count' in end)) {
    const toFrom = isDate(first)
      ? first.until(from as Temporal.PlainDate, { largestUnit: unit as 'days' })
      : first.until(from as Temporal.ZonedDateTime, { largestUnit: unit });
    skip = Math.max(0, Math.floor(toFrom[unit] / interval) - 1);
  }
  // ponytail: fixed period cap; rules with count walk from start, so a range far past start comes back short
  for (let i = skip; i < skip + MAX_PERIODS; i++) {
    const period = first.add({ [unit]: i * interval });
    if (compare(period, to) >= 0) break;
    for (const date of candidates(period)) {
      if (compare(date, start) > 0 && !emit(date)) return result;
    }
  }
  return result;
}
