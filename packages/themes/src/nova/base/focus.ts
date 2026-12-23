import { createThemePart, createVariableTemplate } from '@awdlab/jig-themes/api';

export const ringTemplate = createVariableTemplate({
  scope: 'ring',
  variables: {
    alpha: null,
    alphaNeutral: null,
    alphaStrong: null,
  },
});

/** Alphas of the soft field rings and glows. Dark mode mixes in more, since a translucent ring loses contrast on dark surfaces. */
export const ring = createThemePart({
  scope: 'ring',
  variables: [ringTemplate],
  root: {
    values: {
      alpha: '20%',
      alphaNeutral: '25%',
      alphaStrong: '30%',
    },
  },
  dark: {
    values: {
      alpha: '32%',
      alphaNeutral: '45%',
      alphaStrong: '42%',
    },
  },
});

/** Outline of a focused nova control: black on light, white on dark, so it stands out next to every kind. */
export function controlRing(v: (name: 'color.text') => string): string {
  return `2px solid ${v('color.text')}`;
}

/** Translucent glow around an element that is being moved; not a focus indicator, its contrast is too low. */
export function softRing(v: (name: 'color.primary.500' | 'ring.alphaStrong') => string): string {
  return `color-mix(in oklab, ${v('color.primary.500')} ${v('ring.alphaStrong')}, transparent)`;
}
