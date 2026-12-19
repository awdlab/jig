import type { CalendarDisabledDates } from './types';

const dayStamp = (date: Date) =>
  date.getFullYear() * 10000 + date.getMonth() * 100 + date.getDate();

/** Whether `date` lies within `min` and `max`, compared by calendar day so the time of day is ignored. */
export function isWithinBounds(date: Date, min: Date | null, max: Date | null): boolean {
  const day = dayStamp(date);
  return (!min || day >= dayStamp(min)) && (!max || day <= dayStamp(max));
}

/** Moves `date` onto the day of the nearest bound when it falls outside them, keeping its time of day. */
export function clampToBounds(date: Date, min: Date | null, max: Date | null): Date {
  const bound = !isWithinBounds(date, min, null)
    ? min
    : !isWithinBounds(date, null, max)
      ? max
      : null;
  const clamped = new Date(date);
  if (bound) {
    clamped.setFullYear(bound.getFullYear(), bound.getMonth(), bound.getDate());
  }
  return clamped;
}

/** Whether `disabledDates` excludes the day of `date`; a predicate receives that day at midnight. */
export function isDisabledDate(date: Date, disabledDates: CalendarDisabledDates): boolean {
  if (!disabledDates) {
    return false;
  }
  if (typeof disabledDates === 'function') {
    return disabledDates(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
  }
  const day = dayStamp(date);
  return disabledDates.some(d => dayStamp(d) === day);
}

/** Whether the day of `date` can be selected: within `min` / `max` and not in `disabledDates`. */
export function isSelectable(
  date: Date,
  min: Date | null,
  max: Date | null,
  disabledDates: CalendarDisabledDates
): boolean {
  return isWithinBounds(date, min, max) && !isDisabledDate(date, disabledDates);
}
