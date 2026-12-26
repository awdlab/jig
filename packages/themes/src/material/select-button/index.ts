import { createThemePart, css } from '@awdlab/jig-themes/api';
import { selectButtonStyles as baseSelectButtonStyles } from '@awdlab/jig-themes/base/select-button';
import { colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { selectButtonControlTemplate } from '@awdlab/jig-themes/templates/select-button';

export const selectButtonStyles = createThemePart({
  controlTemplate: selectButtonControlTemplate,
  base: baseSelectButtonStyles,
  dependencies: [colorsTemplate, sizesTemplate],
  root: {
    css: ({ v, c, d }) => css`
      ${c('invalid')} {
        border: 1px solid ${v('color.invalid.border')};
        border-radius: ${v('size.rounded.md')};
      }
    `,
  },
});
