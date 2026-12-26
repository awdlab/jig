import { createThemePart, css } from '@awdlab/jig-themes/api';
import { recurrenceInputStyles as baseRecurrenceInputStyles } from '@awdlab/jig-themes/base/recurrence-input';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { recurrenceInputControlTemplate } from '@awdlab/jig-themes/templates/recurrence-input';

export const recurrenceInputStyles = createThemePart({
  controlTemplate: recurrenceInputControlTemplate,
  base: baseRecurrenceInputStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c, d }) => css`
      ${c('panel')} {
        font-size: ${v('font.size.sm')};
        color: ${v('color.foreground')};
      }
      ${c('inline')} {
        background: ${v('color.background')};
        border: 1px solid ${v('color.border')};
        border-radius: ${v('size.rounded.lg')};
      }
      ${c('input-field')} {
        --icon-size: 14px;
        gap: ${v('size.padding.md')};
      }
      ${c('panel')} > * + * {
        border-top: 1px solid ${v('color.border')};
      }
      ${c('section')} {
        padding: calc(${v('size.padding.lg')} * 1.5) calc(${v('size.padding.xl')} * 1.5);
        gap: calc(${v('size.padding.md')} * 1.25) ${v('size.padding.xl')};
      }
      ${c('section-title')} {
        font-size: ${v('font.size.xs')};
        font-weight: ${v('font.weight.semibold')};
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: ${v('color.muted.foreground')};
      }
      ${c('controls')} {
        gap: ${v('size.padding.md')};
      }
      ${c('controls')}:has(${d('count')}:disabled) {
        color: ${v('color.muted.foreground')};
      }
      ${c('end-options')} {
        column-gap: ${v('size.padding.lg')};
      }
      ${c('preview')} {
        gap: calc(${v('size.padding.md')} * 1.25);
        padding: ${v('size.padding.lg')} calc(${v('size.padding.xl')} * 1.5);
        background: ${v('color.muted.base')};
        color: ${v('color.muted.foreground')};
        font-size: ${v('font.size.sm')};
        border-end-start-radius: calc(${v('size.rounded.md')} - 1px);
        border-end-end-radius: calc(${v('size.rounded.md')} - 1px);
      }
      ${c('inline')} > ${c('preview')} {
        border-end-start-radius: calc(${v('size.rounded.lg')} - 1px);
        border-end-end-radius: calc(${v('size.rounded.lg')} - 1px);
      }
      ${c('preview-item')} {
        color: ${v('color.foreground')};
      }
    `,
  },
});
