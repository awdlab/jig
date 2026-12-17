import { plannerHeaderStyles } from '@awdlab/jig-themes/nova/planner-header';
import { createThemePart } from '@awdlab/jig-themes/api';
import {
  colorsTemplate,
  controlRing,
  fontTemplate,
  ringTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { plannerStyles as base, plannerThemeCss } from '@awdlab/jig-themes/base/planner';
import { plannerControlTemplate } from '@awdlab/jig-themes/templates/planner';

export const plannerStyles = createThemePart({
  controlTemplate: plannerControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate, ringTemplate],
  root: {
    css: ({ v, c }) =>
      plannerThemeCss(c, {
        background: v('color.background'),
        text: v('color.text'),
        muted: v('color.surface.600'),
        mutedStrong: v('color.surface.700'),
        line: v('color.border'),
        subtle: v('color.surface.50'),
        hover: v('color.surface.100'),
        accent: v('color.primary.500'),
        accentStrong: v('color.primary.600'),
        accentText: v('color.primary.700'),
        accentContrast: v('color.primary.500-contrast'),
        danger: v('color.error.500'),
        ring: controlRing(v),
        radius: v('size.rounded.sm'),
        padSm: v('size.padding.sm'),
        padMd: v('size.padding.md'),
        padLg: v('size.padding.lg'),
        padXl: v('size.padding.xl'),
        fontXs: v('font.size.xs'),
        fontSm: v('font.size.sm'),
        fontLg: v('font.size.lg'),
        weightMedium: v('font.weight.medium'),
        weightSemibold: v('font.weight.semibold'),
        palette: {
          primary: v('color.primary.500'),
          secondary: v('color.secondary.500'),
          accent: v('color.accent.500'),
          surface: v('color.surface.500'),
          info: v('color.info.500'),
          success: v('color.success.500'),
          warning: v('color.warning.500'),
          error: v('color.error.500'),
        },
      }),
  },
});

/** The Nova planner and planner header parts; add them with `nova.with(novaPlanner)`. */
export const novaPlanner = [plannerStyles, plannerHeaderStyles];
