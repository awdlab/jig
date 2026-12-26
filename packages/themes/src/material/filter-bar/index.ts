import { createThemePart, css } from '@awdlab/jig-themes/api';
import { filterBarStyles as baseFilterBarStyles } from '@awdlab/jig-themes/base/filter-bar';
import { colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { filterBarControlTemplate } from '@awdlab/jig-themes/templates/filter-bar';

export const filterBarStyles = createThemePart({
  controlTemplate: filterBarControlTemplate,
  base: baseFilterBarStyles,
  dependencies: [colorsTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        gap: ${v('size.padding.md')};
      }
      ${c('search-row')} {
        gap: ${v('size.padding.sm')};
      }
      ${c('chips')} {
        gap: ${v('size.padding.sm')};
      }
    `,
  },
});
