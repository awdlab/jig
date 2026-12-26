import { createThemePart, css } from '@awdlab/jig-themes/api';
import { accordionStyles as baseAccordionStyles } from '@awdlab/jig-themes/base/accordion';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { accordionControlTemplate } from '@awdlab/jig-themes/templates/accordion';

export const accordionStyles = createThemePart({
  controlTemplate: accordionControlTemplate,
  base: baseAccordionStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    // shadcn accordion has no surrounding box; rows are separated by their own bottom borders.
    css: ({ v, c }) => css`
      ${c('root')} {
        font-size: ${v('font.size.sm')};
        background: transparent;
        border: none;
        display: block;
      }
    `,
  },
});
