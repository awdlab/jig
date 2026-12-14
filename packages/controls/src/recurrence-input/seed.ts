import { weekdayOf } from './types';
import type { RecurrenceDate, RecurrenceFrequency, RecurrenceNth, RecurrenceRule } from './types';

export type SeededPattern = Pick<RecurrenceRule, 'byDay' | 'pattern' | 'month'>;

/** Derives the default weekly/monthly pattern from the start date. */
export function seedPattern(
  freq: RecurrenceFrequency,
  start: RecurrenceDate,
  mode: 'day' | 'nth'
): SeededPattern {
  if (freq === 'weekly') return { byDay: [weekdayOf(start)] };
  if (freq !== 'monthly') return {};
  if (mode === 'day') return { pattern: { byMonthDay: start.day } };
  const nth = Math.ceil(start.day / 7);
  return { pattern: { nth: (nth === 5 ? -1 : nth) as RecurrenceNth, day: weekdayOf(start) } };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Re-seeds on start change only while the pattern still equals what `oldStart` would seed. */
export function reseedOnStartChange(
  rule: RecurrenceRule,
  oldStart: RecurrenceDate
): RecurrenceRule {
  const { freq } = rule;
  if (freq !== 'weekly' && freq !== 'monthly') return rule;
  const mode = rule.pattern && 'nth' in rule.pattern ? 'nth' : 'day';
  const old = seedPattern(freq, oldStart, mode);
  const next = seedPattern(freq, rule.start, mode);
  const out = { ...rule };
  if (rule.byDay && same(rule.byDay, old.byDay)) out.byDay = next.byDay;
  if (rule.pattern && same(rule.pattern, old.pattern)) out.pattern = next.pattern;
  return out;
}
