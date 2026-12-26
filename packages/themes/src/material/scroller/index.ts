import { createThemePart, css } from '@awdlab/jig-themes/api';
import { scrollerStyles as baseScrollerStyles } from '@awdlab/jig-themes/base/scroller';
import { colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { scrollerControlTemplate } from '@awdlab/jig-themes/templates/scroller';

export const scrollerStyles = createThemePart({
  controlTemplate: scrollerControlTemplate,
  base: baseScrollerStyles,
  dependencies: [colorsTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css``,
  },
});
