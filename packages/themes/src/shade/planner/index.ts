import { plannerHeaderStyles } from '@awdlab/jig-themes/shade/planner-header';
import { createThemePart, css } from '@awdlab/jig-themes/api';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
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
        ${c('item')}[data-placement='all-day'],
        ${c('item')}[data-placement='timed'] {
          color: ${v('color.foreground')};
          box-shadow: none;
          border: 1px solid color-mix(in srgb, var(--jig-planner-color) 30%, ${v('color.border')});
          border-inline-start: 3px solid var(--jig-planner-color);
          &[data-continues-before] {
            border-inline-start-width: 1px;
          }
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

/** The Shade planner and planner header parts; add them with `shade.with(shadePlanner)`. */
export const shadePlanner = [plannerStyles, plannerHeaderStyles];
