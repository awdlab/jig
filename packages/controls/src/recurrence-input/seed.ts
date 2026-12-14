import { weekdayOf } from './types';
import type { RecurrenceDate, RecurrenceFrequency, RecurrenceNth, RecurrenceRule } from './types';

export type SeededPattern = Pick<RecurrenceRule, 'byDay' | 'monthly'>;

/** Derives the default weekly/monthly pattern from the start date. */
export function seedPattern(
  freq: RecurrenceFrequency,
  start: RecurrenceDate,
  monthlyMode: 'day' | 'weekday'
): SeededPattern {
  if (freq === 'weekly') return { byDay: [weekdayOf(start)] };
  if (freq !== 'monthly') return {};
  if (monthlyMode === 'day') return { monthly: { byMonthDay: start.day } };
  const nth = Math.ceil(start.day / 7);
  return { monthly: { weekday: weekdayOf(start), nth: (nth === 5 ? -1 : nth) as RecurrenceNth } };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Re-seeds on start change only while the pattern still equals what `oldStart` would seed. */
export function reseedOnStartChange(
  rule: RecurrenceRule,
  oldStart: RecurrenceDate
): RecurrenceRule {
  const { freq } = rule;
  if (freq !== 'weekly' && freq !== 'monthly') return rule;
  const mode = rule.monthly && 'weekday' in rule.monthly ? 'weekday' : 'day';
  const old = seedPattern(freq, oldStart, mode);
  const next = seedPattern(freq, rule.start, mode);
  const out = { ...rule };
  if (rule.byDay && same(rule.byDay, old.byDay)) out.byDay = next.byDay;
  if (rule.monthly && same(rule.monthly, old.monthly)) out.monthly = next.monthly;
  return out;
}
