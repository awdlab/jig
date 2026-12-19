import { MAX_MONTH_DAYS, weekdayOf } from './types';
import { compareDates, firstMatch } from './expand';
import type {
  RecurrenceDate,
  RecurrenceFrequency,
  RecurrenceNth,
  RecurrencePattern,
  RecurrenceRule,
} from './types';

export type SeededPattern = Pick<RecurrenceRule, 'byDay' | 'pattern' | 'month'>;

type DayPattern = Extract<RecurrencePattern, { byMonthDay: number }>;
type NthPattern = Extract<RecurrencePattern, { nth: RecurrenceNth }>;

/** The start's own day of the month, or its nth weekday (a fifth week counts as the last). */
export function startPattern(start: RecurrenceDate, mode: 'day'): DayPattern;
export function startPattern(start: RecurrenceDate, mode: 'nth'): NthPattern;
export function startPattern(start: RecurrenceDate, mode: 'day' | 'nth'): RecurrencePattern;
export function startPattern(start: RecurrenceDate, mode: 'day' | 'nth'): RecurrencePattern {
  if (mode === 'day') return { byMonthDay: start.day };
  const nth = Math.ceil(start.day / 7);
  return { nth: (nth === 5 ? -1 : nth) as RecurrenceNth, day: weekdayOf(start) };
}

/** Derives the default weekly/monthly pattern from the start date. */
export function seedPattern(
  freq: RecurrenceFrequency,
  start: RecurrenceDate,
  mode: 'day' | 'nth'
): SeededPattern {
  if (freq === 'weekly') return { byDay: [weekdayOf(start)] };
  if (freq !== 'monthly' && freq !== 'yearly') return {};
  const pattern = startPattern(start, mode);
  return freq === 'yearly' ? { month: start.month, pattern } : { pattern };
}

const sameDays = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every(day => b.includes(day));

const samePattern = (a: RecurrencePattern, b: RecurrencePattern) =>
  'byMonthDay' in a
    ? 'byMonthDay' in b && a.byMonthDay === b.byMonthDay
    : 'nth' in b && a.nth === b.nth && a.day === b.day;

const modeOf = (rule: RecurrenceRule) => (rule.pattern && 'nth' in rule.pattern ? 'nth' : 'day');

/** True while `byDay`, `pattern` and `month` still equal what `anchor` would seed (omitted counts as seeded). */
export function isSeeded(rule: RecurrenceRule, anchor: RecurrenceDate): boolean {
  const { freq } = rule;
  if (freq !== 'weekly' && freq !== 'monthly' && freq !== 'yearly') return true;
  const seed = seedPattern(freq, anchor, modeOf(rule));
  if (rule.byDay && !(seed.byDay && sameDays(rule.byDay, seed.byDay))) return false;
  if (rule.pattern && !(seed.pattern && samePattern(rule.pattern, seed.pattern))) return false;
  return !(rule.month && rule.month !== seed.month);
}

/** Clamps a month day above the month's longest length; `-1` and nth patterns are unchanged. */
export function clampMonthDay(pattern: RecurrencePattern, month: number): RecurrencePattern {
  if (!('byMonthDay' in pattern)) return pattern;
  const max = MAX_MONTH_DAYS[month - 1] ?? 31;
  return pattern.byMonthDay > max ? { byMonthDay: max } : pattern;
}

/** The end date picking "On" sets: one month after `start`. */
export const defaultUntil = (start: RecurrenceDate) => start.add({ months: 1 });

/** Applies a typed start (reseeding a still-seeded pattern, else snapping to the first match) and keeps `until` from falling before it. */
export function applyStart(
  rule: RecurrenceRule,
  typed: RecurrenceDate,
  anchor: RecurrenceDate
): RecurrenceRule {
  const out = moveStart(rule, typed, anchor);
  const { end } = out;
  return end && 'until' in end && compareDates(end.until, out.start) < 0
    ? { ...out, end: { until: defaultUntil(out.start) } }
    : out;
}

function moveStart(
  rule: RecurrenceRule,
  typed: RecurrenceDate,
  anchor: RecurrenceDate
): RecurrenceRule {
  const { freq } = rule;
  if (!freq) return { ...rule, start: typed };
  if (!isSeeded(rule, anchor)) {
    return { ...rule, start: firstMatch({ ...rule, start: typed }) ?? typed };
  }
  const seed = seedPattern(freq, typed, modeOf(rule));
  const out = { ...rule, start: typed };
  if (rule.byDay) out.byDay = seed.byDay;
  if (rule.pattern) out.pattern = seed.pattern;
  if (rule.month) out.month = seed.month;
  return out;
}

/** Moves start to the first date the pattern produces on or after `anchor`. */
export function snapToPattern(rule: RecurrenceRule, anchor: RecurrenceDate): RecurrenceRule {
  return { ...rule, start: firstMatch({ ...rule, start: anchor }) ?? anchor };
}
