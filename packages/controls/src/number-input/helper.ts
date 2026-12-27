import { addWithPrecision, clamp } from '@awdlab/jig/utils';

export { decimalPlaces, roundToPrecision } from '@awdlab/jig/utils';

/** Locale-specific separators derived from `Intl.NumberFormat`. */
export type LocaleNumberInfo = {
  /** The decimal separator, e.g. `.` (en) or `,` (de). */
  decimal: string;
  /** The grouping (thousands) separator, e.g. `,` (en) or `.` (de). */
  group: string;
  /** Digits in the group before the decimal separator and in every group before that one. */
  groupSizes: readonly [first: number, others: number];
  /**
   * The locale's digit glyphs indexed by value (`digits[0]` … `digits[9]`).
   * Non-Latin numbering systems (e.g. `ar-EG` → `٠…٩`) are mapped back to
   * ASCII before parsing. `null` when the locale already uses ASCII digits.
   */
  digits: readonly string[] | null;
};

/** Derives the decimal/grouping separators and digit glyphs for a locale. */
export function localeNumberInfo(locale: string): LocaleNumberInfo {
  // Long enough for three groups, which shows group sizes such as 12,34,56,789 (en-IN).
  const parts = new Intl.NumberFormat(locale).formatToParts(1234567890.5);
  const plain = new Intl.NumberFormat(locale, { useGrouping: false });
  const digits = Array.from({ length: 10 }, (_, i) => plain.format(i));
  const isAscii = digits.every((glyph, i) => glyph === String(i));
  const groups = parts.filter(p => p.type === 'integer').map(p => Array.from(p.value).length);
  const first = groups.length > 1 ? groups.at(-1)! : 3;
  return {
    groupSizes: [first, groups.length > 2 ? groups.at(-2)! : first],
    decimal: parts.find(p => p.type === 'decimal')?.value ?? '.',
    group: parts.find(p => p.type === 'group')?.value ?? ',',
    digits: isAscii ? null : digits,
  };
}

export type ParsedNumber =
  | { kind: 'empty' }
  | { kind: 'invalid' }
  | { kind: 'value'; value: number };

/** What may separate groups: the locale's own separator in any of its spellings, and spaces. */
function groupPattern(group: string): string {
  if (/['\u2019]/.test(group)) {
    return `['\u2019\\s]`;
  }
  return `[${group.replace(/[\]\\^-]/g, '\\$&')}\\s]`;
}

/**
 * Parses user-typed text into a number using the locale's separators. Grouping
 * separators only count where the locale groups digits, so `1,500` is 1500 in
 * English while `1,5` is `invalid`. Exponent notation is accepted; anything else
 * non-numeric is `invalid`.
 */
export function parseLocaleNumber(text: string, info: LocaleNumberInfo): ParsedNumber {
  const trimmed = text.trim();
  if (!trimmed) {
    return { kind: 'empty' };
  }
  // Some locales format negative numbers with a true minus sign or direction marks.
  let normalized = trimmed.replace(/[\u200e\u200f\u061c]/g, '').replace(/\u2212/g, '-');
  // Map non-Latin digit glyphs (e.g. ar-EG ٠…٩) back to ASCII before validating.
  if (info.digits) {
    for (let i = 0; i < 10; i++) {
      normalized = normalized.split(info.digits[i]!).join(String(i));
    }
  }
  const [first, others] = info.groupSizes;
  const group = groupPattern(info.group);
  normalized = normalized.replace(
    new RegExp(
      `^([+-]?)([1-9]\\d{0,${others - 1}}(?:${group}\\d{${others}})*${group}\\d{${first}})(?!\\d)`
    ),
    (_, sign: string, integer: string) => sign + integer.replace(/\D/g, '')
  );
  if (normalized.includes(info.group)) {
    return { kind: 'invalid' };
  }
  if (info.decimal !== '.') {
    normalized = normalized.split(info.decimal).join('.');
  }
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i.test(normalized)) {
    return { kind: 'invalid' };
  }
  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return { kind: 'invalid' };
  }
  return { kind: 'value', value };
}

/** Clamps `value` into `[min, max]`; open bounds when `null`/`undefined`. */
export function clampValue(value: number, min?: number | null, max?: number | null): number {
  return clamp(value, min ?? -Infinity, max ?? Infinity);
}

/**
 * Steps `current` by `amount` in `direction`, clamped into `[min, max]` (no
 * wrapping). The result is rounded to the combined precision of the operands
 * so float drift (`0.1 + 0.2`) never surfaces. Stepping from `null` seeds at
 * `min` (increment) or `max` (decrement), falling back to `0` on open bounds.
 */
export function stepNumberValue(
  current: number | null,
  direction: 1 | -1,
  amount: number,
  min?: number | null,
  max?: number | null
): number {
  if (current === null) {
    const seed = direction === 1 ? (min ?? 0) : (max ?? 0);
    return clampValue(seed, min, max);
  }
  return clampValue(addWithPrecision(current, direction * amount), min, max);
}
