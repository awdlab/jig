import { createThemePart, css } from '@awdlab/jig-themes/api';
import { globalStyles as baseGlobalStyles } from '@awdlab/jig-themes/base/global';
import { globalControlTemplate } from '@awdlab/jig-themes/templates/global';

export const globalStyles = createThemePart({
  controlTemplate: globalControlTemplate,
  base: baseGlobalStyles,
  dependencies: [],
  root: {
    css: () => css``,
  },
});
