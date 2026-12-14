import { createThemePart, css } from '@awdlab/jig-themes/api';
import { baseStyles } from '@awdlab/jig-themes/base';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { recurrenceInputControlTemplate } from '@awdlab/jig-themes/templates/recurrence-input';

export const recurrenceInputStyles = createThemePart({
  controlTemplate: recurrenceInputControlTemplate,
  base: baseStyles.recurrenceInput,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        font-size: ${v('font.size.sm')};
        color: ${v('color.foreground')};
        background: ${v('color.background')};
      }
      ${c('inline')} {
        display: flex;
        flex-direction: column;
        gap: ${v('size.padding.md')};
        padding: ${v('size.padding.md')};
        border: 1px solid ${v('color.border')};
        border-radius: ${v('size.rounded.lg')};
      }
      ${c('row')} {
        column-gap: ${v('size.padding.md')};
      }
      ${c('row')} > :not(${c('row-label')}) {
        gap: ${v('size.padding.sm')};
      }
      ${c('row-label')} {
        font-weight: ${v('font.weight.semibold')};
      }
      ${c('preview')} {
        gap: ${v('size.padding.sm')};
        color: ${v('color.surface.600')};
      }
    `,
  },
});
