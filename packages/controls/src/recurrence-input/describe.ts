import { RECURRENCE_WEEKDAYS, recurrenceRuleErrors, weekdayOf } from './types';
import type { RecurrenceDayKind, RecurrenceNth, RecurrenceRule, RecurrenceWeekday } from './types';

export type RecurrenceTranslate = (key: string, params?: Record<string, string | number>) => string;

export const NTH = {
  1: 'first',
  2: 'second',
  3: 'third',
  4: 'fourth',
  [-1]: 'last',
} as const satisfies Record<RecurrenceNth, string>;

export function weekdayName(day: RecurrenceWeekday, locale: string, weekday: 'short' | 'long') {
  return Temporal.PlainDate.from('2024-01-01')
    .add({ days: RECURRENCE_WEEKDAYS.indexOf(day) })
    .toLocaleString(locale, { weekday });
}

export function monthName(month: number, locale: string) {
  return Temporal.PlainDate.from({ year: 2024, month, day: 1 }).toLocaleString(locale, {
    month: 'long',
  });
}

export function dayKindName(day: RecurrenceDayKind, t: RecurrenceTranslate, locale: string) {
  return day === 'weekday' || day === 'weekendDay'
    ? t(`dayKind_${day}`)
    : weekdayName(day, locale, 'long');
}

function patternPhrase(
  rule: RecurrenceRule,
  t: RecurrenceTranslate,
  locale: string,
  freq: 'monthly' | 'yearly'
): string {
  const { pattern, start } = rule;
  const month = rule.month ?? start.month;
  if (pattern && 'nth' in pattern) {
    const nth = t(`nth_${NTH[pattern.nth]}`);
    const day = dayKindName(pattern.day, t, locale);
    return freq === 'monthly'
      ? t('onNthWeekday', { nth, weekday: day })
      : t('onYearNthWeekday', { nth, weekday: day, month: monthName(month, locale) });
  }
  const byMonthDay = pattern?.byMonthDay ?? start.day;
  if (byMonthDay === -1) {
    return freq === 'monthly'
      ? t('onLastDay')
      : t('onYearLastDay', { month: monthName(month, locale) });
  }
  if (freq === 'monthly') return t('onMonthDay', { day: byMonthDay });
  const date = Temporal.PlainDate.from({ year: 2024, month, day: byMonthDay });
  return t('onYearDate', { date: date.toLocaleString(locale, { month: 'long', day: 'numeric' }) });
}

export function onPhrase(
  rule: RecurrenceRule,
  t: RecurrenceTranslate,
  locale: string
): string | null {
  if (recurrenceRuleErrors(rule).length) return null;
  if (rule.freq === 'weekly') {
    const first = RECURRENCE_WEEKDAYS.indexOf(rule.weekStart ?? 'mo');
    const days = new Set(rule.byDay ?? [weekdayOf(rule.start)]);
    const ordered = [
      ...RECURRENCE_WEEKDAYS.slice(first),
      ...RECURRENCE_WEEKDAYS.slice(0, first),
    ].filter(d => days.has(d));
    return t('onDays', { days: ordered.map(d => weekdayName(d, locale, 'short')).join(', ') });
  }
  if (rule.freq === 'monthly') return patternPhrase(rule, t, locale, 'monthly');
  if (rule.freq === 'yearly') return patternPhrase(rule, t, locale, 'yearly');
  return null;
}

/** The `one` / `other` plural category of `count` in `locale`. */
export const pluralOf = (count: number, locale: string) =>
  new Intl.PluralRules(locale).select(count) === 'one' ? 'one' : 'other';

/** Builds a localized sentence such as "Every 2 weeks on Mon, Wed, until Mar 1, 2027". */
export function describeRecurrence(
  rule: RecurrenceRule,
  translate: RecurrenceTranslate,
  locale: string
): string {
  const { freq, interval = 1, end } = rule;
  if (!freq) return translate('doesNotRepeat');

  const parts = [
    interval === 1 ? translate(`every_${freq}`) : translate(`everyN_${freq}`, { n: interval }),
  ];
  const on = onPhrase(rule, translate, locale);
  if (on) parts[0] += ` ${on}`;
  if (end) {
    parts.push(
      'count' in end
        ? translate(`count_${pluralOf(end.count, locale)}`, { count: end.count })
        : translate('until', { date: end.until.toLocaleString(locale, { dateStyle: 'medium' }) })
    );
  }
  return parts.join(', ');
}
