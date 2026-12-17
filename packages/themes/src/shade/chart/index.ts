import { createThemePart } from '@awdlab/jig-themes/api';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { chartStyles as base, chartThemeCss } from '@awdlab/jig-themes/base/chart';
import { chartControlTemplate } from '@awdlab/jig-themes/templates/chart';

export const chartStyles = createThemePart({
  controlTemplate: chartControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) =>
      chartThemeCss(c, {
        text: v('color.foreground'),
        muted: v('color.muted.foreground'),
        grid: `color-mix(in srgb, ${v('color.border')} 70%, transparent)`,
        surface: v('color.background'),
        border: v('color.border'),
        fontSm: v('font.size.sm'),
        radius: v('size.rounded.sm'),
        palette: [
          v('color.info'),
          v('color.success'),
          v('color.warning'),
          v('color.destructive.base'),
          v('color.primary.base'),
          `color-mix(in srgb, ${v('color.primary.base')} 60%, ${v('color.background')})`,
          v('color.muted.foreground'),
          `color-mix(in srgb, ${v('color.primary.base')} 35%, ${v('color.background')})`,
        ],
      }),
  },
});

/** The Shade chart parts; add them with `shade.with(shadeChart)`. */
export const shadeChart = [chartStyles];
