import { describe, expect, it } from 'vitest';

import { isYearHalfTyped, nativeBounds, parseNativeDate, toNativeDate } from './native';

describe('toNativeDate', () => {
  const date = new Date(2025, 7, 5, 9, 4, 3);

  it('formats a date in local time for each native type', () => {
    expect(toNativeDate(date, null)).toBe('2025-08-05');
    expect(toNativeDate(date, 'minutes')).toBe('2025-08-05T09:04');
    expect(toNativeDate(date, 'seconds')).toBe('2025-08-05T09:04:03');
    expect(toNativeDate(null, null)).toBe('');
  });
});

describe('parseNativeDate', () => {
  it('reads date and datetime-local values in local time', () => {
    expect(parseNativeDate('2025-08-05')).toEqual(new Date(2025, 7, 5));
    expect(parseNativeDate('2025-08-05T09:04')).toEqual(new Date(2025, 7, 5, 9, 4));
    expect(parseNativeDate('2025-08-05T09:04:03')).toEqual(new Date(2025, 7, 5, 9, 4, 3));
  });

  it('reads an empty or broken value as null', () => {
    expect(parseNativeDate('')).toBeNull();
    expect(parseNativeDate(null)).toBeNull();
    expect(parseNativeDate('08/05/2025')).toBeNull();
  });

  it('round-trips with toNativeDate', () => {
    const date = new Date(1900, 0, 1, 23, 59, 59);
    expect(parseNativeDate(toNativeDate(date, 'seconds'))).toEqual(date);
  });
});

describe('isYearHalfTyped', () => {
  it('knows the years on the way to a four-digit one', () => {
    for (const year of ['0002', '0020', '0202']) {
      expect(isYearHalfTyped(`${year}-03-15`)).toBe(true);
    }
    expect(isYearHalfTyped('2027-03-15')).toBe(false);
    expect(isYearHalfTyped('')).toBe(false);
    expect(isYearHalfTyped(null)).toBe(false);
  });
});

describe('nativeBounds', () => {
  const min = new Date(1900, 0, 1, 15, 30);
  const max = new Date(2199, 11, 31, 8, 0);

  it('maps the bounds to days for type="date"', () => {
    expect(nativeBounds(min, max, null)).toEqual({ min: '1900-01-01', max: '2199-12-31' });
  });

  it('spans the whole first and last day for datetime-local', () => {
    expect(nativeBounds(min, max, 'minutes')).toEqual({
      min: '1900-01-01T00:00',
      max: '2199-12-31T23:59',
    });
    expect(nativeBounds(min, max, 'seconds')).toEqual({
      min: '1900-01-01T00:00:00',
      max: '2199-12-31T23:59:59',
    });
  });

  it('leaves a missing bound open', () => {
    expect(nativeBounds(null, null, 'minutes')).toEqual({ min: null, max: null });
  });
});
