import { createThemePart, css } from '@awdlab/jig-themes/api';
import { stateStyles as baseStateStyles } from '@awdlab/jig-themes/base/state';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { stateControlTemplate } from '@awdlab/jig-themes/templates/state';

export const stateStyles = createThemePart({
  controlTemplate: stateControlTemplate,
  base: baseStateStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('kind-cancelled')} {
        color: ${v('color.muted.foreground')};
      }

      ${c('kind-success')} {
        color: ${v('color.success')};
      }

      ${c('kind-warning')} {
        color: ${v('color.warning')};
      }

      ${c('kind-error')} {
        color: ${v('color.destructive.base')};
      }
    `,
  },
});
