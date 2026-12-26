import { createThemePart, css } from '@awdlab/jig-themes/api';
import { radioGroupStyles as baseRadioGroupStyles } from '@awdlab/jig-themes/base/radio-group';
import { colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { radioGroupControlTemplate } from '@awdlab/jig-themes/templates/radio-group';

export const radioGroupStyles = createThemePart({
  controlTemplate: radioGroupControlTemplate,
  base: baseRadioGroupStyles,
  dependencies: [colorsTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('invalid')} {
        border: 1px solid ${v('color.destructive.base')};
        border-radius: ${v('size.rounded.md')};
        padding: 0.5rem;
      }
    `,
  },
});
