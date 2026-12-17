import { createThemePart } from '@awdlab/jig-themes/api';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { editorStyles as base, editorThemeCss } from '@awdlab/jig-themes/base/editor';
import { editorControlTemplate } from '@awdlab/jig-themes/templates/editor';

export const editorStyles = createThemePart({
  controlTemplate: editorControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c, d }) =>
      editorThemeCss(c, d, {
        background: v('color.background'),
        text: v('color.foreground'),
        muted: v('color.muted.foreground'),
        line: v('color.border'),
        subtle: v('color.muted.base'),
        accent: v('color.primary.base'),
        accentText: v('color.foreground'),
        danger: v('color.destructive.base'),
        ring: v('color.ring'),
        radius: v('size.rounded.md'),
        padSm: v('size.padding.sm'),
        padMd: v('size.padding.md'),
        padLg: v('size.padding.lg'),
        fontSm: v('font.size.sm'),
        fontMd: v('font.size.md'),
        weightSemibold: v('font.weight.semibold'),
      }),
  },
});

/** The Shade editor parts; add them with `shade.with(shadeEditor)`. */
export const shadeEditor = [editorStyles];
