import type { PlannerSpan, PlannerTime, PlannerView } from './types';
import type { WeekDay } from '@awdlab/jig/calendar';

const MINUTES_PER_DAY = 24 * 60;

/** ISO weekday numbers (1 = Monday) by name. */
export const ISO_WEEKDAY: Record<WeekDay, number> = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 7,
};

/** Brand check that works for native and polyfilled Temporal objects alike. */
function brand(value: unknown): string | undefined {
  return value !== null && typeof value === 'object'
    ? (value as { [Symbol.toStringTag]?: string })[Symbol.toStringTag]
    : undefined;
}

export function isPlainDate(value: unknown): value is Temporal.PlainDate {
  return brand(value) === 'Temporal.PlainDate';
}

export function isZonedDateTime(value: unknown): value is Temporal.ZonedDateTime {
  return brand(value) === 'Temporal.ZonedDateTime';
}

/** Signal equality for optional Temporal values: equal by value, not identity. */
export function temporalEquals<T extends { equals(other: never): boolean }>(
  a: T | null | undefined,
  b: T | null | undefined
): boolean {
  if (a == null || b == null) {
    return a === b;
  }
  return brand(a) === brand(b) && a.equals(b as never);
}

/** Minutes of a duration given as a `Temporal.Duration` or an ISO string such as `'PT30M'`. */
export function durationMinutes(value: Temporal.Duration | string): number {
  const duration = typeof value === 'string' ? Temporal.Duration.from(value) : value;
  return Math.max(1, Math.round(duration.total({ unit: 'minutes' })));
}

/** Minutes after midnight of a wall-clock time; accepts `'24:00'` for the end of the day. */
export function timeMinutes(value: Temporal.PlainTime | string): number {
  if (typeof value === 'string') {
    if (/^24(:00){0,2}$/.test(value)) {
      return MINUTES_PER_DAY;
    }
    value = Temporal.PlainTime.from(value);
  }
  return value.hour * 60 + value.minute;
}

/** The first day of the week containing `date`. */
export function startOfWeek(date: Temporal.PlainDate, firstDay: number): Temporal.PlainDate {
  return date.subtract({ days: (date.dayOfWeek - firstDay + 7) % 7 });
}

/** Every day from `start` up to, not including, `end`. */
export function daysBetween(
  start: Temporal.PlainDate,
  end: Temporal.PlainDate
): Temporal.PlainDate[] {
  const days: Temporal.PlainDate[] = [];
  for (let day = start; Temporal.PlainDate.compare(day, end) < 0; day = day.add({ days: 1 })) {
    days.push(day);
  }
  return days;
}

/** The days a view covers around `anchor`, end exclusive; the agenda covers `agendaDays` from `anchor`. */
export function viewRange(
  view: PlannerView,
  anchor: Temporal.PlainDate,
  firstDay: number,
  agendaDays = 30
): { start: Temporal.PlainDate; end: Temporal.PlainDate } {
  switch (view) {
    case 'agenda':
      return { start: anchor, end: anchor.add({ days: Math.max(1, agendaDays) }) };
    case 'day':
      return { start: anchor, end: anchor.add({ days: 1 }) };
    case 'week': {
      const start = startOfWeek(anchor, firstDay);
      return { start, end: start.add({ days: 7 }) };
    }
    case 'month': {
      const first = anchor.with({ day: 1 });
      const start = startOfWeek(first, firstDay);
      const last = first.add({ months: 1 }).subtract({ days: 1 });
      const end = startOfWeek(last, firstDay).add({ days: 7 });
      return { start, end };
    }
    case 'year': {
      const start = anchor.with({ month: 1, day: 1 });
      return { start, end: start.add({ years: 1 }) };
    }
  }
}

/** The anchor one view step before or after `anchor`. */
export function stepAnchor(
  view: PlannerView,
  anchor: Temporal.PlainDate,
  direction: 1 | -1,
  agendaDays = 30
): Temporal.PlainDate {
  if (view === 'agenda') return anchor.add({ days: direction * Math.max(1, agendaDays) });
  const unit = { day: 'days', week: 'weeks', month: 'months', year: 'years' }[view];
  return anchor.add({ [unit]: direction });
}

/** The agenda's pages count from `origin`, as it can start on any day. */
export interface AgendaPages {
  origin: Temporal.PlainDate;
  days: number;
}

/** Pages of days, weeks and months count from here. */
const firstPage = () => new Temporal.PlainDate(0, 1, 1);

/** The number of the page of `view` that shows `anchor`; one {@link stepAnchor} later is the next number. */
export function pageIndex(
  view: PlannerView,
  anchor: Temporal.PlainDate,
  firstDay: number,
  agenda: AgendaPages
): number {
  switch (view) {
    case 'agenda':
      return Math.floor(dayDiff(agenda.origin, anchor) / agenda.days);
    case 'day':
      return dayDiff(firstPage(), anchor);
    case 'week':
      return Math.floor(dayDiff(firstPage(), startOfWeek(anchor, firstDay)) / 7);
    case 'month':
      return anchor.year * 12 + anchor.month - 1;
    case 'year':
      return anchor.year;
  }
}

/** The first day that page `index` of `view` is about; the reverse of {@link pageIndex}. */
export function pageAnchor(
  view: PlannerView,
  index: number,
  firstDay: number,
  agenda: AgendaPages
): Temporal.PlainDate {
  switch (view) {
    case 'agenda':
      return agenda.origin.add({ days: index * agenda.days });
    case 'day':
      return firstPage().add({ days: index });
    case 'week':
      return startOfWeek(firstPage().add({ days: index * 7 + 6 }), firstDay);
    case 'month':
      return firstPage().add({ months: index });
    case 'year':
      return firstPage().add({ years: index });
  }
}

/** Midnight of `date` in `timeZone`; on a day that starts with a DST gap, the first valid instant. */
export function startOfDay(date: Temporal.PlainDate, timeZone: string): Temporal.ZonedDateTime {
  return date.toZonedDateTime({ timeZone });
}

/** The wall-clock minute in `date` of an instant inside that day, clamped to 0..1440. */
export function minuteOfDay(
  instant: Temporal.ZonedDateTime,
  date: Temporal.PlainDate,
  timeZone: string
): number {
  const local = instant.withTimeZone(timeZone);
  const day = local.toPlainDate();
  const compared = Temporal.PlainDate.compare(day, date);
  if (compared < 0) return 0;
  if (compared > 0) return MINUTES_PER_DAY;
  return local.hour * 60 + local.minute + local.second / 60;
}

/** `date` at a wall-clock minute in `timeZone`; minute 1440 is the next midnight. */
export function atMinute(
  date: Temporal.PlainDate,
  minute: number,
  timeZone: string
): Temporal.ZonedDateTime {
  const whole = Math.round(minute);
  if (whole >= MINUTES_PER_DAY) {
    return startOfDay(date.add({ days: 1 }), timeZone);
  }
  return date
    .toPlainDateTime({ hour: Math.floor(whole / 60), minute: whole % 60 })
    .toZonedDateTime(timeZone, { disambiguation: 'compatible' });
}

/** The span as days in `timeZone`: first day and exclusive last day it touches. */
export function spanDays(
  span: PlannerSpan,
  timeZone: string
): { start: Temporal.PlainDate; end: Temporal.PlainDate } {
  if ('point' in span) {
    const day = span.point.withTimeZone(timeZone).toPlainDate();
    return { start: day, end: day.add({ days: 1 }) };
  }
  if (span.allDay) {
    return { start: span.start, end: span.end };
  }
  const start = span.start.withTimeZone(timeZone);
  const end = span.end.withTimeZone(timeZone);
  const endDay = end.toPlainDate();
  // An end exactly at midnight does not touch the next day.
  const touchesEndDay =
    end.hour !== 0 ||
    end.minute !== 0 ||
    end.second !== 0 ||
    Temporal.PlainDate.compare(endDay, start.toPlainDate()) === 0;
  return { start: start.toPlainDate(), end: touchesEndDay ? endDay.add({ days: 1 }) : endDay };
}

/** Whether two day ranges (end exclusive) overlap. */
export function daysOverlap(
  a: { start: Temporal.PlainDate; end: Temporal.PlainDate },
  b: { start: Temporal.PlainDate; end: Temporal.PlainDate }
): boolean {
  return (
    Temporal.PlainDate.compare(a.start, b.end) < 0 && Temporal.PlainDate.compare(b.start, a.end) < 0
  );
}

/** Whole days between two dates. */
export function dayDiff(from: Temporal.PlainDate, to: Temporal.PlainDate): number {
  return from.until(to, { largestUnit: 'days' }).days;
}

/** A span shifted by whole days, keeping its type. */
export function shiftSpanDays<S extends PlannerSpan>(span: S, days: number): S {
  if (days === 0) return span;
  if ('point' in span) {
    return { point: span.point.add({ days }) } as S;
  }
  return { ...span, start: span.start.add({ days }), end: span.end.add({ days }) } as S;
}

export { MINUTES_PER_DAY };

/**
 * `date` plus a number of wall-clock minutes in `timeZone`; minutes may run past either midnight.
 * A time a DST change skips becomes the moment of the change, so later minutes never come out earlier.
 */
export function wallClock(
  date: Temporal.PlainDate,
  minute: number,
  timeZone: string
): Temporal.ZonedDateTime {
  const local = date.toPlainDateTime().add({ minutes: Math.round(minute) });
  const zoned = local.toZonedDateTime(timeZone, { disambiguation: 'compatible' });
  if (zoned.toPlainDateTime().equals(local)) return zoned;
  return zoned.add({ nanoseconds: 1 }).getTimeZoneTransition('previous') ?? zoned;
}

/** Whether two spans cover the same dates or instants, whatever their time zones. */
export function spansEqual(a: PlannerSpan, b: PlannerSpan): boolean {
  if ('point' in a || 'point' in b) {
    return 'point' in a && 'point' in b && timesEqual(a.point, b.point);
  }
  if (a.allDay !== b.allDay) return false;
  return timesEqual(a.start, b.start) && timesEqual(a.end, b.end);
}

function timesEqual(a: PlannerTime, b: PlannerTime): boolean {
  return isPlainDate(a) || isPlainDate(b)
    ? temporalEquals<PlannerTime>(a, b)
    : a.epochNanoseconds === b.epochNanoseconds;
}

/** `span` with its zoned times moved to the time zone of `original`, so edits keep the item's zone. */
export function inZoneOf<S extends PlannerSpan>(span: S, original: PlannerSpan): S {
  const zone =
    'point' in original
      ? original.point.timeZoneId
      : original.allDay
        ? undefined
        : original.start.timeZoneId;
  if (!zone) return span;
  if ('point' in span) return { point: span.point.withTimeZone(zone) } as S;
  if (span.allDay) return span;
  return { ...span, start: span.start.withTimeZone(zone), end: span.end.withTimeZone(zone) } as S;
}
