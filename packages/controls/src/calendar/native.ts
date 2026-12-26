import { formatDate } from '@awdlab/jig/mask-input';

/** The time a native field shows: none (`type="date"`), minutes or seconds (`type="datetime-local"`). */
export type NativeTime = 'minutes' | 'seconds' | null;

const NATIVE_FORMAT = {
  none: 'yyyy-MM-dd',
  minutes: 'yyyy-MM-ddTHH:mm',
  seconds: 'yyyy-MM-ddTHH:mm:ss',
};

/** Formats `date` in local time as a native `date` or `datetime-local` value. */
export function toNativeDate(date: Date | null, time: NativeTime): string {
  return date ? formatDate(date, NATIVE_FORMAT[time ?? 'none']) : '';
}

/** Parses a native `yyyy-MM-dd[THH:mm[:ss]]` value in local time; `null` when it is empty or invalid. */
export function parseNativeDate(text: string | null): Date | null {
  const match = /^(\d{4,})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(text ?? '');
  if (!match) {
    return null;
  }
  const [year = 0, month = 1, day = 1, hours = 0, minutes = 0, seconds = 0] = match
    .slice(1)
    .map(part => (part === undefined ? 0 : Number(part)));
  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  return isNaN(date.getTime()) ? null : date;
}

/** Whether the year is still being typed: a native field reports `0002`, `0020` and `0202` on the way to `2027`. */
export function isYearHalfTyped(text: string | null): boolean {
  return /^0\d{3}-/.test(text ?? '');
}

/** The native `min` / `max` for the calendar's day bounds: a `datetime-local` spans the whole first and last day. */
export function nativeBounds(
  min: Date | null,
  max: Date | null,
  time: NativeTime
): { min: string | null; max: string | null } {
  const day = (date: Date | null) => (date ? toNativeDate(date, null) : null);
  const start = day(min);
  const end = day(max);
  if (!time) {
    return { min: start, max: end };
  }
  const seconds = time === 'seconds';
  return {
    min: start && `${start}T00:00${seconds ? ':00' : ''}`,
    max: end && `${end}T23:59${seconds ? ':59' : ''}`,
  };
}
