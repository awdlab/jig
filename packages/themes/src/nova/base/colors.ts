import {
  createThemePart,
  createVariableTemplate,
  repeatVariables,
  bestContrast,
  type RGB,
} from '@awdlab/jig-themes/api';
import {
  bubblegumColor,
  bubblegumColorRgb,
  getColorPalette,
  getColorPaletteRgb,
  inkColor,
  inkColorRgb,
  crimsonFlameColor,
  crimsonFlameColorRgb,
  electricSkyColor,
  electricSkyColorRgb,
  forestVerdantColor,
  forestVerdantColorRgb,
  mustardColor,
  mustardColorRgb,
  solarMarigoldColor,
  solarMarigoldColorRgb,
  greyColor,
  greyColorRgb,
} from '@awdlab/jig-themes/nova/colors';

const CONTRAST_SHADES = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;

const CONTRAST_AA = 4.5;

/**
 * Tonal foreground pairs: an in-hue text shade sitting on a same-palette
 * background shade. Emitted as `${fg}-on-${bg}` — the mechanic keeps the tonal
 * shade when it clears AA against that background, flips to its mirror
 * (`1000 - fg`) when the mirror reads better, and falls back to the neutral
 * text/background pick when neither in-hue option clears AA.
 */
const TONAL_PAIRS = [
  { bg: '50', fg: '700' },
  { bg: '100', fg: '600' },
] as const;

const shadeVariables = {
  '50': null,
  '100': null,
  '200': null,
  '300': null,
  '400': null,
  '500': null,
  '600': null,
  '700': null,
  '800': null,
  '900': null,
  '950': null,
};

const contrastVariables = {
  '50-contrast': null,
  '100-contrast': null,
  '200-contrast': null,
  '300-contrast': null,
  '400-contrast': null,
  '500-contrast': null,
  '600-contrast': null,
  '700-contrast': null,
  '800-contrast': null,
  '900-contrast': null,
  '950-contrast': null,
};

const tonalVariables = {
  '700-on-50': null,
  '600-on-100': null,
};

export const colorsTemplate = createVariableTemplate({
  scope: 'color',
  variables: {
    ...repeatVariables(
      ['primary', 'secondary', 'accent', 'error', 'warning', 'info', 'success', 'surface'],
      { ...shadeVariables, ...contrastVariables, ...tonalVariables }
    ),
    background: null,
    border: null,
    text: null,
    disabled: {
      text: null,
      border: null,
      background: null,
    },
    invalid: {
      text: null,
      border: null,
      background: null,
    },
  },
});

function reversePalette<T extends Record<string, unknown>>(palette: T): T {
  const keys = Object.keys(palette);
  const values = Object.values(palette).reverse();

  const newPalette: Record<string, unknown> = {};
  keys.forEach((key, i) => {
    const value = values[i];
    if (value != null) {
      newPalette[key] = value;
    }
  });

  return newPalette as T;
}

/**
 * For each shade, pick the best-contrasting foreground between the theme's
 * `text` and `background` tokens and emit it as a reference to the winning
 * token (e.g. `{color.text}`), so it self-heals within a mode. Computed once
 * per mode in pure JS — no DOM, no canvas.
 */
function contrastRefs(
  shades: Record<string, RGB>,
  textRgb: RGB,
  backgroundRgb: RGB
): Record<string, string> {
  const candidates = [
    { key: 'color.text', rgb: textRgb },
    { key: 'color.background', rgb: backgroundRgb },
  ];

  const refs: Record<string, string> = {};
  for (const shade of CONTRAST_SHADES) {
    const rgb = shades[shade];
    if (!rgb) {
      continue;
    }
    const winner = bestContrast(rgb, candidates);
    if (winner) {
      refs[`${shade}-contrast`] = `{${winner.key}}`;
    }
  }
  return refs;
}

/**
 * Emit tonal foreground refs (`${fg}-on-${bg}`). Prefer the in-hue shade (or
 * its mirror) when it clears AA against the paired background; otherwise fall
 * back to the neutral text/background pick so readability is always guaranteed.
 */
function tonalRefs(
  name: string,
  shades: Record<string, RGB>,
  textRgb: RGB,
  backgroundRgb: RGB
): Record<string, string> {
  const neutral = [
    { key: 'color.text', rgb: textRgb },
    { key: 'color.background', rgb: backgroundRgb },
  ];

  const refs: Record<string, string> = {};
  for (const { bg, fg } of TONAL_PAIRS) {
    const bgRgb = shades[bg];
    const fgRgb = shades[fg];
    const mirror = String(1000 - Number(fg));
    const mirrorRgb = shades[mirror];
    if (!bgRgb || !fgRgb || !mirrorRgb) {
      continue;
    }
    const tonal = bestContrast(bgRgb, [
      { key: `color.${name}.${fg}`, rgb: fgRgb },
      { key: `color.${name}.${mirror}`, rgb: mirrorRgb },
    ]);
    const winner = tonal && tonal.ratio >= CONTRAST_AA ? tonal : bestContrast(bgRgb, neutral);
    if (winner) {
      refs[`${fg}-on-${bg}`] = `{${winner.key}}`;
    }
  }
  return refs;
}

/** The eight nova color families. */
export type NovaColorFamily =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'error'
  | 'warning'
  | 'info'
  | 'success'
  | 'surface';

/** Base hex color per family for {@link novaColorValues}; omitted or `null` keeps the built-in default. */
export type NovaColorBases = Partial<Record<NovaColorFamily, string | null>>;

type Palette = { shades: typeof greyColor; rgb: typeof greyColorRgb };

const DEFAULT_PALETTES: Record<NovaColorFamily, Palette> = {
  primary: { shades: inkColor, rgb: inkColorRgb },
  secondary: { shades: mustardColor, rgb: mustardColorRgb },
  accent: { shades: bubblegumColor, rgb: bubblegumColorRgb },
  error: { shades: crimsonFlameColor, rgb: crimsonFlameColorRgb },
  warning: { shades: solarMarigoldColor, rgb: solarMarigoldColorRgb },
  info: { shades: electricSkyColor, rgb: electricSkyColorRgb },
  success: { shades: forestVerdantColor, rgb: forestVerdantColorRgb },
  surface: { shades: greyColor, rgb: greyColorRgb },
};

function resolvePalette(family: NovaColorFamily, hex: string | null | undefined): Palette {
  return hex == null
    ? DEFAULT_PALETTES[family]
    : { shades: getColorPalette(hex), rgb: getColorPaletteRgb(hex) };
}

function getThemeColors(isDark: boolean, bases: NovaColorBases = {}) {
  const p = <T extends Record<string, unknown>>(palette: T): T =>
    isDark ? reversePalette(palette) : palette;

  const source = (family: NovaColorFamily) => resolvePalette(family, bases[family]);
  const neutral = source('surface');
  const errorShades = p(source('error').shades);

  const grey = p(neutral.shades);
  const greyRgb = p(neutral.rgb);
  const backgroundRgb = greyRgb['25'];
  const textRgb = greyRgb['950'];

  const palette = (name: NovaColorFamily) => {
    const { shades, rgb: shadesRgb } = source(name);
    const rgb = p(shadesRgb);
    return {
      ...p(shades),
      ...contrastRefs(rgb, textRgb, backgroundRgb),
      ...tonalRefs(name, rgb, textRgb, backgroundRgb),
    };
  };

  return {
    primary: palette('primary'),
    secondary: palette('secondary'),
    accent: palette('accent'),
    error: palette('error'),
    warning: palette('warning'),
    info: palette('info'),
    success: palette('success'),
    surface: palette('surface'),
    background: grey['25'],
    /* The palette reverses in dark mode, so a single level can't serve both: `100`
       is the right hairline on light but collapses into the background on dark. */
    border: isDark ? grey['200'] : grey['100'],
    text: grey['950'],
    disabled: {
      text: grey['700'],
      border: grey['300'],
      background: grey['200'],
    },
    invalid: {
      text: errorShades['500'],
      border: errorShades['300'],
      background: errorShades['50'],
    },
  };
}

export const coral = createThemePart({
  scope: 'color',
  variables: [colorsTemplate],
  root: {
    values: getThemeColors(false),
  },
  dark: {
    values: getThemeColors(true),
  },
});

/**
 * Full nova color-token values with any color family recolored from a base hex — the same
 * output that backs the built-in {@link coral} part, including the computed `*-contrast` and
 * tonal `*-on-*` refs, so auto-contrast keeps working on custom colors.
 *
 * Only the hue/saturation of each base matter; the lightness ramp is fixed. `surface` also
 * recolors the `background`/`border`/`text`/`disabled` tokens, and `error` the `invalid` ones.
 *
 * @example novaColorValues({ primary: '#ff0052', secondary: '#ffbe30' }, isDark)
 */
export function novaColorValues(
  bases: NovaColorBases,
  isDark: boolean
): ReturnType<typeof getThemeColors>;
/** Positional form: recolors only `primary` and `surface` (`null` keeps the default). */
export function novaColorValues(
  primaryHex: string | null,
  isDark: boolean,
  surfaceHex?: string | null
): ReturnType<typeof getThemeColors>;
export function novaColorValues(
  basesOrPrimary: NovaColorBases | string | null,
  isDark: boolean,
  surfaceHex: string | null = null
) {
  const bases =
    basesOrPrimary != null && typeof basesOrPrimary === 'object'
      ? basesOrPrimary
      : { primary: basesOrPrimary, surface: surfaceHex };
  return getThemeColors(isDark, bases);
}

type ThemePaletteColor =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'surface';

type ThemePaletteShade =
  | '50'
  | '100'
  | '200'
  | '300'
  | '400'
  | '500'
  | '600'
  | '700'
  | '800'
  | '900'
  | '950';

type ThemePaletteTonal = '700-on-50' | '600-on-100';

type ThemePaletteVarName =
  | `color.${ThemePaletteColor}.${ThemePaletteShade}`
  | `color.${ThemePaletteColor}.${ThemePaletteShade}-contrast`
  | `color.${ThemePaletteColor}.${ThemePaletteTonal}`;

export function themedColors(
  c: (className: `color-${string}`) => string,
  v: (varName: ThemePaletteVarName) => string
): string {
  return (
    ['surface', 'primary', 'secondary', 'accent', 'info', 'success', 'warning', 'error'] as const
  )
    .map(
      color => `
      ${c(`color-${color}`)} {
        --theme-color-950: ${v(`color.${color}.950`)};
        --theme-color-900: ${v(`color.${color}.900`)};
        --theme-color-800: ${v(`color.${color}.800`)};
        --theme-color-700: ${v(`color.${color}.700`)};
        --theme-color-600: ${v(`color.${color}.600`)};
        --theme-color-500: ${v(`color.${color}.500`)};
        --theme-color-400: ${v(`color.${color}.400`)};
        --theme-color-300: ${v(`color.${color}.300`)};
        --theme-color-200: ${v(`color.${color}.200`)};
        --theme-color-100: ${v(`color.${color}.100`)};
        --theme-color-50: ${v(`color.${color}.50`)};
        --theme-color-950-contrast: ${v(`color.${color}.950-contrast`)};
        --theme-color-900-contrast: ${v(`color.${color}.900-contrast`)};
        --theme-color-800-contrast: ${v(`color.${color}.800-contrast`)};
        --theme-color-700-contrast: ${v(`color.${color}.700-contrast`)};
        --theme-color-600-contrast: ${v(`color.${color}.600-contrast`)};
        --theme-color-500-contrast: ${v(`color.${color}.500-contrast`)};
        --theme-color-400-contrast: ${v(`color.${color}.400-contrast`)};
        --theme-color-300-contrast: ${v(`color.${color}.300-contrast`)};
        --theme-color-200-contrast: ${v(`color.${color}.200-contrast`)};
        --theme-color-100-contrast: ${v(`color.${color}.100-contrast`)};
        --theme-color-50-contrast: ${v(`color.${color}.50-contrast`)};
        --theme-color-700-on-50: ${v(`color.${color}.700-on-50`)};
        --theme-color-600-on-100: ${v(`color.${color}.600-on-100`)};
      }
      `
    )
    .join('\n');
}
