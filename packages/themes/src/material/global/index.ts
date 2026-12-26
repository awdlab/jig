import { createThemePart, css } from '@awdlab/jig-themes/api';
import { globalStyles as baseGlobalStyles } from '@awdlab/jig-themes/base/global';
import { fontTemplate } from '@awdlab/jig-themes/material/base';
import { globalControlTemplate } from '@awdlab/jig-themes/templates/global';

export const globalStyles = createThemePart({
  controlTemplate: globalControlTemplate,
  base: baseGlobalStyles,
  dependencies: [fontTemplate],
  root: {
    css: ({ v }) => css`
      /* The doubled class outranks the base parts' font-family: inherit on native hosts. */
      .jig-control.jig-control:not(.jig-unstyled) {
        font-family: ${v('font.family')};
      }
    `,
  },
});
