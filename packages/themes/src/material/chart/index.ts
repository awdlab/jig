import { createThemePart } from '@awdlab/jig-themes/api';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { chartStyles as base, chartThemeCss } from '@awdlab/jig-themes/base/chart';
import { chartControlTemplate } from '@awdlab/jig-themes/templates/chart';

export const chartStyles = createThemePart({
  controlTemplate: chartControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) =>
      chartThemeCss(c, {
        text: v('color.text'),
        muted: v('color.surface.600'),
        grid: `color-mix(in srgb, ${v('color.border')} 45%, transparent)`,
        surface: v('color.background'),
        border: v('color.border'),
        fontSm: v('font.size.sm'),
        radius: v('size.rounded.sm'),
        palette: [
          v('color.primary.500'),
          v('color.secondary.500'),
          v('color.accent.500'),
          v('color.info.500'),
          v('color.success.500'),
          v('color.warning.500'),
          v('color.error.500'),
          v('color.surface.500'),
        ],
      }),
  },
});

/** The Material chart parts; add them with `material.with(materialChart)`. */
export const materialChart = [chartStyles];
