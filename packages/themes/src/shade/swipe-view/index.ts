import { createThemePart, css } from '@awdlab/jig-themes/api';
import { baseStyles } from '@awdlab/jig-themes/base';
import { swipeViewControlTemplate } from '@awdlab/jig-themes/templates/swipe-view';

export const swipeViewStyles = createThemePart({
  controlTemplate: swipeViewControlTemplate,
  base: baseStyles.swipeView,
  dependencies: [],
  root: {
    css: () => css``,
  },
});
