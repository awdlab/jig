import { getColorPalette } from '@awdlab/jig-themes/nova/colors';
import { describe, expect, it } from 'vitest';

import { coral, novaColorValues } from './colors.js';

describe('novaColorValues', () => {
  it('options form equals the positional form for primary and surface', () => {
    for (const isDark of [false, true]) {
      expect(novaColorValues({ primary: '#ff0052', surface: '#334455' }, isDark)).toEqual(
        novaColorValues('#ff0052', isDark, '#334455')
      );
      expect(novaColorValues({}, isDark)).toEqual(novaColorValues(null, isDark));
    }
  });

  it('empty options reproduce the built-in coral values', () => {
    expect(novaColorValues({}, false)).toEqual(coral.root?.values);
  });

  it('recolors secondary from its own hex with refs into its own family', () => {
    const values = novaColorValues({ secondary: '#ffbe30' }, false);
    const palette = getColorPalette('#ffbe30');
    expect(values.secondary['500']).toBe(palette['500']);
    expect(values.secondary['700']).toBe(palette['700']);
    for (const tonal of ['700-on-50', '600-on-100'] as const) {
      expect(values.secondary[tonal]).toMatch(/^\{color\.(secondary\.\d+|text|background)\}$/);
      expect(values.secondary[tonal]).not.toContain('primary');
    }
    expect(values.primary).toEqual(novaColorValues({}, false).primary);
  });

  it('error drives the invalid tokens', () => {
    const values = novaColorValues({ error: '#aa00ff' }, false);
    expect(values.invalid.text).toBe(getColorPalette('#aa00ff')['500']);
  });
});
