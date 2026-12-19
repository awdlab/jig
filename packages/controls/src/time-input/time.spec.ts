import { describe, expect, it } from 'vitest';

import { clampTime, formatTime, normalizeTime, parseTime, timeMaskFormat } from './time';

describe('normalizeTime', () => {
  it('pads the hours and adds or drops the seconds', () => {
    expect(normalizeTime('9:05', false)).toBe('09:05');
    expect(normalizeTime('09:05', true)).toBe('09:05:00');
    expect(normalizeTime('09:05:30', false)).toBe('09:05');
    expect(normalizeTime('09:05:30.250', true)).toBe('09:05:30');
  });

  it('rejects text that is no time', () => {
    expect(normalizeTime('', false)).toBeNull();
    expect(normalizeTime(null, false)).toBeNull();
    expect(normalizeTime('24:00', false)).toBeNull();
    expect(normalizeTime('12:60', false)).toBeNull();
  });
});

describe('clampTime', () => {
  it('moves a time outside the bounds onto the nearest bound', () => {
    expect(clampTime('07:00', '08:00', '17:00')).toBe('08:00');
    expect(clampTime('18:30', '08:00', '17:00')).toBe('17:00');
    expect(clampTime('12:00', '08:00', '17:00')).toBe('12:00');
    expect(clampTime('00:00', null, null)).toBe('00:00');
  });
});

describe('mask conversion', () => {
  it('adds seconds to a format without them', () => {
    expect(timeMaskFormat('HH:mm', true)).toBe('HH:mm:ss');
    expect(timeMaskFormat('hh:mm a', true)).toBe('hh:mm:ss a');
    expect(timeMaskFormat('HH:mm:ss', true)).toBe('HH:mm:ss');
    expect(timeMaskFormat('HH:mm', false)).toBe('HH:mm');
  });

  it('round-trips a 12-hour format', () => {
    expect(formatTime('21:05', 'hh:mm a')).toBe('09:05 PM');
    expect(parseTime('09:05 PM', 'hh:mm a', false)).toBe('21:05');
    expect(parseTime('12:00 AM', 'hh:mm a', true)).toBe('00:00:00');
  });

  it('formats nothing as null and rejects text off the format', () => {
    expect(formatTime(null, 'HH:mm')).toBeNull();
    expect(parseTime('9', 'HH:mm', false)).toBeNull();
  });
});
