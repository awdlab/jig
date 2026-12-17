import { plannerHeaderStyles } from '@awdlab/jig-themes/material/planner-header';
import { createThemePart, css } from '@awdlab/jig-themes/api';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { plannerStyles as base, plannerThemeCss } from '@awdlab/jig-themes/base/planner';
import { plannerControlTemplate } from '@awdlab/jig-themes/templates/planner';

export const plannerStyles = createThemePart({
  controlTemplate: plannerControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) =>
      plannerThemeCss(c, {
        background: v('color.background'),
        text: v('color.text'),
        muted: v('color.surface.600'),
        mutedStrong: v('color.surface.700'),
        line: `color-mix(in srgb, ${v('color.border')} 45%, transparent)`,
        subtle: v('color.surface.50'),
        hover: `color-mix(in srgb, ${v('color.text')} 8%, transparent)`,
        accent: v('color.primary.500'),
        accentStrong: v('color.primary.600'),
        accentText: v('color.primary.700'),
        accentContrast: v('color.primary.500-contrast'),
        danger: v('color.error.500'),
        ring: `color-mix(in srgb, ${v('color.primary.500')} 50%, transparent)`,
        radius: v('size.rounded.md'),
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
      }) +
      css`
        /* Material: tonal containers, no accent stripe, elevation while dragging. */
        ${c('item')}[data-placement='timed'] {
          border-inline-start: 0;
          border-radius: ${v('size.rounded.md')};
          background: color-mix(in srgb, var(--jig-planner-color) 22%, ${v('color.background')});
        }
        ${c('item')}[data-placement='all-day'] {
          border-inline-start: 0;
          border-radius: ${v('size.rounded.md')};
          background: color-mix(in srgb, var(--jig-planner-color) 22%, ${v('color.background')});
        }
        ${c('item')}[data-ghost] {
          box-shadow:
            0 2px 6px 2px rgb(0 0 0 / 0.15),
            0 1px 2px rgb(0 0 0 / 0.3);
        }
        ${c('day-header-weekday')}, ${c('month-weekday')} {
          text-transform: none;
          letter-spacing: 0.01em;
          font-weight: ${v('font.weight.medium')};
        }
      `,
  },
});

/** The Material planner and planner header parts; add them with `material.with(materialPlanner)`. */
export const materialPlanner = [plannerStyles, plannerHeaderStyles];
