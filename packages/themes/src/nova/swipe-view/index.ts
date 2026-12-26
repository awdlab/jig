import { createThemePart, css } from '@awdlab/jig-themes/api';
import { swipeViewStyles as baseSwipeViewStyles } from '@awdlab/jig-themes/base/swipe-view';
import { swipeViewControlTemplate } from '@awdlab/jig-themes/templates/swipe-view';

export const swipeViewStyles = createThemePart({
  controlTemplate: swipeViewControlTemplate,
  base: baseSwipeViewStyles,
  dependencies: [],
  root: {
    css: () => css``,
  },
});
