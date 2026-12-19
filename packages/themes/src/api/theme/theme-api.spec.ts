import { describe, expect, it } from 'vitest';

import { combineVariations } from './combine-variations.js';
import { repeatVariables } from './repeat-variables.js';
import { createTheme } from './theme.js';
import { createThemePart } from './theme-part.js';

describe('combineVariations', () => {
  it('produces every pair, first list outermost', () => {
    expect(combineVariations(['sm', 'lg'], ['solid', 'ghost'])).toEqual([
      ['sm', 'solid'],
      ['sm', 'ghost'],
      ['lg', 'solid'],
      ['lg', 'ghost'],
    ]);
  });

  it('is empty when either list is', () => {
    expect(combineVariations([], ['a'])).toEqual([]);
    expect(combineVariations(['a'], [])).toEqual([]);
  });
});

describe('repeatVariables', () => {
  it('repeats the variable set under each variation', () => {
    expect(repeatVariables(['primary', 'surface'], { 50: null, 100: null })).toEqual({
      primary: { 50: null, 100: null },
      surface: { 50: null, 100: null },
    });
  });

  it('nests a dotted variation', () => {
    expect(repeatVariables(['a.b'], { x: null })).toEqual({ a: { b: { x: null } } });
  });
});

describe('Theme.with', () => {
  const button = createThemePart({ scope: 'button' });
  const planner = createThemePart({ scope: 'planner' });
  const header = createThemePart({ scope: 'planner-header' });
  const theme = createTheme('Nova', [button], { colors: ['primary'] as const });

  it('adds part lists and single parts, keeping name and meta', () => {
    const extended = theme.with([planner, header]);
    expect(extended.parts).toEqual([button, planner, header]);
    expect(extended.name).toBe('Nova');
    expect(extended.meta).toEqual(theme.meta);
    expect(theme.parts).toEqual([button]);
  });

  it('replaces a part of the same scope and chains', () => {
    const ownButton = createThemePart({ scope: 'button' });
    expect(theme.with(planner).with(ownButton).parts).toEqual([planner, ownButton]);
  });
});
