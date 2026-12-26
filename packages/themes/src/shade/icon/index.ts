import { createThemePart, css } from '@awdlab/jig-themes/api';
import { iconStyles as baseIconStyles } from '@awdlab/jig-themes/base/icon';
import { iconControlTemplate } from '@awdlab/jig-themes/templates/icon';

export const iconStyles = createThemePart({
  controlTemplate: iconControlTemplate,
  base: baseIconStyles,
  dependencies: [],
  root: {
    // Icons stay undecorated and inherit `currentColor` via the base part (svg fill: currentColor).
    css: () => css``,
  },
});
