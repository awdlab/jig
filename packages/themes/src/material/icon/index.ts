import { createThemePart, css } from '@awdlab/jig-themes/api';
import { iconStyles as baseIconStyles } from '@awdlab/jig-themes/base/icon';
import { colorsTemplate } from '@awdlab/jig-themes/material/base';
import { iconControlTemplate } from '@awdlab/jig-themes/templates/icon';

export const iconStyles = createThemePart({
  controlTemplate: iconControlTemplate,
  base: baseIconStyles,
  dependencies: [colorsTemplate],
  root: {
    css: ({ v, c }) => css``,
  },
});
