import { JigError } from '@awdlab/jig/utils';

import { RECURRENCE_WEEKDAYS, recurrenceRuleErrors, weekdayOf } from './types';
import type { RecurrenceDate, RecurrenceRule, RecurrenceWeekday } from './types';

type Freq = NonNullable<RecurrenceRule['freq']>;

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
export const compareDates = (a: RecurrenceDate, b: RecurrenceDate) =>
  isDate(a)
    ? Temporal.PlainDate.compare(a, b as Temporal.PlainDate)
    : Temporal.ZonedDateTime.compare(a, b as Temporal.ZonedDateTime);
const dayIndex = (w: RecurrenceWeekday) => RECURRENCE_WEEKDAYS.indexOf(w) + 1;

const DAY_KINDS: Record<string, readonly number[]> = {
  weekday: [1, 2, 3, 4, 5],
  weekendDay: [6, 7],
};

/** The first period of the walk and the date `rule` produces inside one period. */
function periodPlan(rule: RecurrenceRule, freq: Freq) {
  const { start } = rule;
  const weekStart = dayIndex(rule.weekStart ?? 'mo');
  let first: RecurrenceDate = start;
  if (freq === 'weekly') first = start.subtract({ days: (start.dayOfWeek - weekStart + 7) % 7 });
  if (freq === 'monthly') first = start.with({ day: 1 });
  if (freq === 'yearly') first = start.with({ month: rule.month ?? start.month, day: 1 });
  const offsets = (rule.byDay ?? [weekdayOf(start)])
    .map(w => (dayIndex(w) - weekStart + 7) % 7)
    .sort((a, b) => a - b);
  const pattern = rule.pattern ?? { byMonthDay: start.day };

  const candidates = (period: RecurrenceDate): RecurrenceDate[] => {
    if (freq === 'weekly') return offsets.map(days => period.add({ days }));
    if (freq !== 'monthly' && freq !== 'yearly') return [period];
    if ('byMonthDay' in pattern) {
      const day = pattern.byMonthDay === -1 ? period.daysInMonth : pattern.byMonthDay;
      return day <= period.daysInMonth ? [period.with({ day })] : [];
    }
    const set = DAY_KINDS[pattern.day] ?? [dayIndex(pattern.day as RecurrenceWeekday)];
    const days: number[] = [];
    for (let day = 1; day <= period.daysInMonth; day++) {
      if (set.includes(period.with({ day }).dayOfWeek)) days.push(day);
    }
    const day = pattern.nth > 0 ? days[pattern.nth - 1] : days[days.length - 1];
    return day === undefined ? [] : [period.with({ day })];
  };
  return { first, candidates };
}

/** The first date on or after `rule.start` the pattern produces; null if the rule is invalid or never matches. */
export function firstMatch(rule: RecurrenceRule): RecurrenceDate | null {
  const { start, freq, interval = 1 } = rule;
  if (recurrenceRuleErrors(rule).length) return null;
  if (!freq) return start;
  const { first, candidates } = periodPlan(rule, freq);
  try {
    for (let i = 0; i < MAX_PERIODS; i++) {
      const hit = candidates(first.add({ [UNITS[freq]]: i * interval })).find(
        date => compareDates(date, start) >= 0
      );
      if (hit) return hit;
    }
  } catch (e) {
    if (!(e instanceof RangeError)) throw e;
  }
  return null;
}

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
    if (date !== start && end && 'until' in end && compareDates(date, end.until) > 0) return false;
    if (compareDates(date, to) >= 0) return false;
    if (compareDates(date, from) >= 0) result.push(date);
    seen++;
    return !(end && 'count' in end && seen >= end.count) && result.length < limit;
  };

  if (limit < 1 || !emit(start) || !freq) return result;

  const { first, candidates } = periodPlan(rule, freq);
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
    if (compareDates(period, to) >= 0) break;
    for (const date of candidates(period)) {
      if (compareDates(date, start) > 0 && !emit(date)) return result;
    }
  }
  return result;
}
