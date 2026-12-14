import { isDateOnly } from './types';
import type { RecurrenceDate } from './types';

/** Converts to a local `Date` carrying the value's wall-clock fields. */
export function toDate(value: RecurrenceDate): Date {
  return isDateOnly(value)
    ? new Date(value.year, value.month - 1, value.day)
    : new Date(value.year, value.month - 1, value.day, value.hour, value.minute, value.second);
}

/** Converts a local `Date` back, reading its wall-clock fields in the zone implied by `like`. */
export function fromDate(
  date: Date,
  like: RecurrenceDate | 'date' | { timeZone: string }
): RecurrenceDate {
  const zone =
    like === 'date'
      ? undefined
      : 'timeZone' in like
        ? like.timeZone
        : isDateOnly(like)
          ? undefined
          : like.timeZoneId;
  const fields = { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
  if (!zone) return Temporal.PlainDate.from(fields);
  return Temporal.ZonedDateTime.from({
    ...fields,
    hour: date.getHours(),
    minute: date.getMinutes(),
    second: date.getSeconds(),
    timeZone: zone,
  });
}
