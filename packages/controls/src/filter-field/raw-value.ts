function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * Formats a calendar date as the raw value of a `date` or `dateTime` condition.
 *
 * @internal
 */
export function dateToRawValue(date: Date | null, withTime: boolean): string | null {
  if (!date || Number.isNaN(date.getTime())) {
    return null;
  }
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return withTime ? `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}` : day;
}

/**
 * Reads the selected values of a `list` condition.
 *
 * @internal
 */
export function parseListRawValue(rawValue: string | null | undefined): readonly string[] {
  try {
    const parsed: unknown = JSON.parse(rawValue || '[]');
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

/**
 * Formats the value of a multi-select as the raw value of a `list` condition.
 *
 * @internal
 */
export function listToRawValue(value: unknown): string | null {
  const selected = (Array.isArray(value) ? value : value == null ? [] : [value]).map(String);
  return selected.length > 0 ? JSON.stringify(selected) : null;
}
