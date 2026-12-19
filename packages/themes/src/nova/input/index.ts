import { createThemePart, css } from '@awdlab/jig-themes/api';
import { baseStyles } from '@awdlab/jig-themes/base';
import { nativeActiveSection } from '@awdlab/jig-themes/base/input';
import { colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/nova/base';
import { inputControlTemplate } from '@awdlab/jig-themes/templates/input';

export const inputStyles = createThemePart({
  controlTemplate: inputControlTemplate,
  base: baseStyles.input,
  dependencies: [colorsTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')}::placeholder {
        color: ${v('color.surface.600')};
        opacity: 1;
      }
      ${nativeActiveSection(c('root'))} {
        background-color: ${v('color.accent.100')};
        color: ${v('color.accent.100-contrast')};
        border-radius: ${v('size.rounded.sm')};
      }
    `,
  },
});
