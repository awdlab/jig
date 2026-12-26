import { isPlainDate } from './temporal';

import type { PlannerSpan, PlannerTimeFormat, PlannerView } from './types';

const formatters = new Map<string, Intl.DateTimeFormat>();

/** A cached `Intl.DateTimeFormat`. */
function formatter(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let format = formatters.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, format);
  }
  return format;
}

/** Formats a `PlainDate` without any time zone shift. */
export function formatDate(
  date: Temporal.PlainDate,
  locale: string,
  options: Intl.DateTimeFormatOptions
): string {
  return formatter(locale, { ...options, timeZone: 'UTC' }).format(
    Date.UTC(date.year, date.month - 1, date.day)
  );
}

/** A day as its number and the text the locale puts before and after it, e.g. `Tue, Dec` `15` or `Di.,` `15.` `Dez.`. */
export function formatDayParts(
  date: Temporal.PlainDate,
  locale: string
): { before: string; day: string; after: string } {
  const parts = formatter(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).formatToParts(Date.UTC(date.year, date.month - 1, date.day));
  const index = parts.findIndex(part => part.type === 'day');
  const text = (from: number, to?: number) =>
    parts
      .slice(from, to)
      .map(part => part.value)
      .join('')
      .trim();
  const after = text(index + 1);
  // The dot of an ordinal number stays with the number.
  const dot = after.startsWith('.') ? '.' : '';
  return {
    before: text(0, index),
    day: text(index, index + 1) + dot,
    after: after.slice(dot.length).trim(),
  };
}

/**
 * Formats the wall-clock time of an instant in `timeZone`, e.g. `9:30 AM` or `09:30`. `time` overrides the hour style
 * (`{ hour: '2-digit' }` for `09:30` in a locale that writes `9:30`, `{ hourCycle: 'h23' }` for a 24-hour clock).
 */
export function formatTime(
  instant: Temporal.ZonedDateTime,
  locale: string,
  timeZone: string,
  time: PlannerTimeFormat = {}
): string {
  return formatter(locale, { hour: 'numeric', minute: '2-digit', ...time, timeZone }).format(
    instant.epochMilliseconds
  );
}

/** An hour label for the time gutter, e.g. `9 AM` or `09:00`; `time` as for {@link formatTime}. */
export function formatHour(hour: number, locale: string, time: PlannerTimeFormat = {}): string {
  const hour12 = formatter(locale, { hour: 'numeric', ...time }).resolvedOptions().hour12;
  return formatter(locale, {
    hour: 'numeric',
    minute: hour12 ? undefined : '2-digit',
    ...time,
    timeZone: 'UTC',
  }).format(Date.UTC(2000, 0, 1, hour));
}

/** The time part of a span, such as `9:00 – 10:30`; empty for all-day spans. */
export function formatSpanTime(
  span: PlannerSpan,
  locale: string,
  timeZone: string,
  time: PlannerTimeFormat = {}
): string {
  if ('point' in span) {
    return formatTime(span.point, locale, timeZone, time);
  }
  if (span.allDay) {
    return '';
  }
  return `${formatTime(span.start, locale, timeZone, time)} – ${formatTime(span.end, locale, timeZone, time)}`;
}

/** The full span for announcements and accessible names, with dates. */
export function formatSpan(
  span: PlannerSpan,
  locale: string,
  timeZone: string,
  time: PlannerTimeFormat = {}
): string {
  const day: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
  if ('point' in span) {
    return `${formatter(locale, { ...day, timeZone }).format(span.point.epochMilliseconds)}, ${formatTime(span.point, locale, timeZone, time)}`;
  }
  if (span.allDay) {
    const last = span.end.subtract({ days: 1 });
    return last.equals(span.start)
      ? formatDate(span.start, locale, day)
      : `${formatDate(span.start, locale, day)} – ${formatDate(last, locale, day)}`;
  }
  const start = span.start.withTimeZone(timeZone);
  const end = span.end.withTimeZone(timeZone);
  const startDay = formatter(locale, { ...day, timeZone }).format(span.start.epochMilliseconds);
  if (start.toPlainDate().equals(end.toPlainDate())) {
    return `${startDay}, ${formatTime(span.start, locale, timeZone, time)} – ${formatTime(span.end, locale, timeZone, time)}`;
  }
  const endDay = formatter(locale, { ...day, timeZone }).format(span.end.epochMilliseconds);
  return `${startDay}, ${formatTime(span.start, locale, timeZone, time)} – ${endDay}, ${formatTime(span.end, locale, timeZone, time)}`;
}

/** The days a span covers, without times: `Monday, December 14` or a range of days. */
export function formatSpanDays(span: PlannerSpan, locale: string, timeZone: string): string {
  const day: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric' };
  let first: Temporal.PlainDate;
  let last: Temporal.PlainDate;
  if ('point' in span) {
    first = last = span.point.withTimeZone(timeZone).toPlainDate();
  } else if (span.allDay) {
    first = span.start;
    last = span.end.subtract({ days: 1 });
  } else {
    first = span.start.withTimeZone(timeZone).toPlainDate();
    last = span.end.withTimeZone(timeZone).subtract({ nanoseconds: 1 }).toPlainDate();
  }
  return Temporal.PlainDate.compare(last, first) <= 0
    ? formatDate(first, locale, day)
    : `${formatDate(first, locale, day)} – ${formatDate(last, locale, day)}`;
}

/** The title of the visible range: `15 December 2026`, `Dec 14 – 20, 2026` (week and agenda), `December 2026`, `2026`. */
export function formatRangeTitle(
  view: PlannerView,
  anchor: Temporal.PlainDate,
  start: Temporal.PlainDate,
  end: Temporal.PlainDate,
  locale: string
): string {
  switch (view) {
    case 'day':
      return formatDate(anchor, locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    case 'week':
    case 'agenda': {
      const last = end.subtract({ days: 1 });
      return formatter(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).formatRange(
        Date.UTC(start.year, start.month - 1, start.day),
        Date.UTC(last.year, last.month - 1, last.day)
      );
    }
    case 'month':
      return formatDate(anchor, locale, { month: 'long', year: 'numeric' });
    case 'year':
      return String(anchor.year);
  }
}

/** Whether a value is a `PlainDate`, re-exported for templates. */
export const isAllDayValue = isPlainDate;
