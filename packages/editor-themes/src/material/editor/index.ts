import { createThemePart } from '@awdlab/jig-themes/api';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { editorStyles as base } from '@awdlab/jig-editor-themes/base/editor';
import { editorThemeCss } from '@awdlab/jig-editor-themes/shared';
import { editorControlTemplate } from '@awdlab/jig-editor-themes/templates/editor';

export const editorStyles = createThemePart({
  controlTemplate: editorControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c, d }) =>
      editorThemeCss(c, d, {
        background: v('color.background'),
        text: v('color.text'),
        muted: v('color.surface.600'),
        line: `color-mix(in srgb, ${v('color.border')} 45%, transparent)`,
        subtle: v('color.surface.50'),
        accent: v('color.primary.500'),
        accentText: v('color.primary.700'),
        danger: v('color.error.500'),
        ring: `color-mix(in srgb, ${v('color.primary.500')} 50%, transparent)`,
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
