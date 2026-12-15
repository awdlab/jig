import { createThemePart, css } from '@awdlab/jig-themes/api';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/nova/base';
import { plannerHeaderStyles as base } from '@awdlab/jig-planner-themes/base/planner-header';
import { plannerHeaderControlTemplate } from '@awdlab/jig-planner-themes/templates/planner-header';

export const plannerHeaderStyles = createThemePart({
  controlTemplate: plannerHeaderControlTemplate,
  base,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        padding: ${v('size.padding.md')} 0;
        color: ${v('color.text')};
      }
      ${c('title')} {
        font-size: ${v('font.size.lg')};
        font-weight: ${v('font.weight.semibold')};
      }
    `,
  },
});
