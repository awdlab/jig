import { createThemePart, css } from '@awdlab/jig-themes/api';
import { itemViewStyles as baseItemViewStyles } from '@awdlab/jig-themes/base/item-view';
import { colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { itemViewControlTemplate } from '@awdlab/jig-themes/templates/item-view';

export const itemViewStyles = createThemePart({
  controlTemplate: itemViewControlTemplate,
  base: baseItemViewStyles,
  dependencies: [colorsTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        gap: 4px;
      }
    `,
  },
});
