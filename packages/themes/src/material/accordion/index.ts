import { createThemePart, css } from '@awdlab/jig-themes/api';
import { accordionStyles as baseAccordionStyles } from '@awdlab/jig-themes/base/accordion';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { accordionControlTemplate } from '@awdlab/jig-themes/templates/accordion';

export const accordionStyles = createThemePart({
  controlTemplate: accordionControlTemplate,
  base: baseAccordionStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        background: ${v('color.background')};
        border: 1px solid ${v('color.border')};
        border-radius: ${v('size.rounded.lg')};
        display: block;
        /* clip panel hover/content to the rounded group corners */
        overflow: hidden;
      }
    `,
  },
});
