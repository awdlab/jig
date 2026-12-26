import { describe, expect, it } from 'vitest';

import { findByTypedText } from './typeahead';

const items = [
  { label: 'Alpha', value: 'a' },
  { label: 'Bravo', value: 'b', disabled: true },
  { label: () => 'New York', value: 'ny' },
  { label: 'New Zealand', value: 'nz' },
  { label: 'Nepal', value: 'np' },
];
const find = (typed: string, current = -1) => findByTypedText(items, typed, current)?.value;

describe('findByTypedText', () => {
  it('finds the next label that starts with the text, wrapping around', () => {
    expect(find('n')).toBe('ny');
    expect(find('N', 2)).toBe('nz');
    expect(find('n', 4)).toBe('ny');
  });

  it('stays on the current item while the text still matches it', () => {
    expect(find('ne', 3)).toBe('nz');
    expect(find('new z', 2)).toBe('nz');
  });

  it('steps through the matches of a repeated letter', () => {
    expect(find('nn', 2)).toBe('nz');
    expect(find('nnn', 3)).toBe('np');
  });

  it('skips disabled items and reports no match', () => {
    expect(find('b')).toBeUndefined();
    expect(find('xy')).toBeUndefined();
  });
});
