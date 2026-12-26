import { createThemePart, css } from '@awdlab/jig-themes/api';
import { itemViewStyles as baseItemViewStyles } from '@awdlab/jig-themes/base/item-view';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { itemViewControlTemplate } from '@awdlab/jig-themes/templates/item-view';

export const itemViewStyles = createThemePart({
  controlTemplate: itemViewControlTemplate,
  base: baseItemViewStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        font-size: ${v('font.size.sm')};
        gap: 4px;
      }
    `,
  },
});
