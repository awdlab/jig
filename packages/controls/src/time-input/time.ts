import { formatDate, parseDate } from '@awdlab/jig/mask-input';

/** Reads `H:mm[:ss]` as `'HH:mm'`, or `'HH:mm:ss'` with `seconds`; `null` when it holds no valid time. */
export function normalizeTime(value: string | null | undefined, seconds: boolean): string | null {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(value ?? '');
  if (!match) {
    return null;
  }
  const [, hours = '', minutes = '', secs = '00'] = match;
  if (+hours > 23 || +minutes > 59 || +secs > 59) {
    return null;
  }
  const time = `${hours.padStart(2, '0')}:${minutes}`;
  return seconds ? `${time}:${secs}` : time;
}

/** Moves `time` onto `min` or `max` when it lies outside them; all three must share one form. */
export function clampTime(time: string, min: string | null, max: string | null): string {
  if (min && time < min) {
    return min;
  }
  return max && time > max ? max : time;
}

/** The mask pattern for `format`, with seconds after the minutes when `seconds` is set and `format` has none. */
export function timeMaskFormat(format: string, seconds: boolean): string {
  return seconds && !format.includes('s') ? format.replace('mm', 'mm:ss') : format;
}

/** Formats an `'HH:mm[:ss]'` time as the text of the mask pattern `format`. */
export function formatTime(time: string | null, format: string): string | null {
  if (!time) {
    return null;
  }
  const [hours = 0, minutes = 0, seconds = 0] = time.split(':').map(Number);
  return formatDate(new Date(2000, 0, 1, hours, minutes, seconds), format);
}

/** Parses text in the mask pattern `format` into `'HH:mm'`, or `'HH:mm:ss'` with `seconds`. */
export function parseTime(text: string, format: string, seconds: boolean): string | null {
  const date = parseDate(text, format);
  return date && normalizeTime(formatDate(date, 'HH:mm:ss'), seconds);
}
