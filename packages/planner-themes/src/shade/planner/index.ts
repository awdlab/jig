import { createThemePart, css } from '@awdlab/jig-themes/api';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { plannerStyles as base } from '@awdlab/jig-planner-themes/base/planner';
import { plannerThemeCss } from '@awdlab/jig-planner-themes/shared';
import { plannerControlTemplate } from '@awdlab/jig-planner-themes/templates/planner';

export const plannerStyles = createThemePart({
  controlTemplate: plannerControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) =>
      plannerThemeCss(c, {
        background: v('color.background'),
        text: v('color.foreground'),
        muted: v('color.muted.foreground'),
        mutedStrong: v('color.foreground'),
        line: v('color.border'),
        subtle: v('color.muted.base'),
        hover: v('color.accent.base'),
        accent: v('color.primary.base'),
        accentStrong: v('color.primary.base'),
        accentText: v('color.primary.base'),
        accentContrast: v('color.primary.foreground'),
        danger: v('color.destructive.base'),
        ring: v('color.ring'),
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
          primary: v('color.primary.base'),
          secondary: v('color.secondary.foreground'),
          accent: v('color.accent.foreground'),
          surface: v('color.muted.foreground'),
          info: v('color.info'),
          success: v('color.success'),
          warning: v('color.warning'),
          error: v('color.destructive.base'),
        },
      }) +
      css`
        /* Flat and low-chrome: tinted bars instead of filled ones, no separators in the head. */
        ${c('item')}[data-placement='all-day'] {
          background: color-mix(in srgb, var(--jig-planner-color) 14%, ${v('color.background')});
          color: ${v('color.foreground')};
          box-shadow: inset 3px 0 0 var(--jig-planner-color);
          &:hover {
            background: color-mix(in srgb, var(--jig-planner-color) 22%, ${v('color.background')});
          }
        }
        ${c('item')}[data-placement='timed'] {
          color: ${v('color.foreground')};
          box-shadow: none;
          border: 1px solid color-mix(in srgb, var(--jig-planner-color) 30%, ${v('color.border')});
          border-left: 3px solid var(--jig-planner-color);
        }
        ${c('item')}[data-ghost] {
          box-shadow: 0 4px 12px -4px rgb(0 0 0 / 0.2);
        }
        ${c('day-header-weekday')}, ${c('month-weekday')} {
          text-transform: none;
          letter-spacing: 0;
          font-weight: ${v('font.weight.medium')};
        }
      `,
  },
});
