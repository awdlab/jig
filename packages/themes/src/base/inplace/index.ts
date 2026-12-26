import { createThemePart, css } from '@awdlab/jig-themes/api';
import { inplaceControlTemplate } from '@awdlab/jig-themes/templates/inplace';

export const inplaceStyles = createThemePart({
  controlTemplate: inplaceControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('display')} {
        font: inherit;
        text-align: start;
      }
    `,
  },
});
