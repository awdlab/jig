import { createThemePart, css } from '@awdlab/jig-themes/api';
import { movableStyles as baseMovableStyles } from '@awdlab/jig-themes/base/api';
import { movableDirectiveTemplate } from '@awdlab/jig-themes/templates/api';

export const movableStyles = createThemePart({
  controlTemplate: movableDirectiveTemplate,
  base: baseMovableStyles,
  dependencies: [],
  root: {
    css: ({ v, c }) => css`
      ${c('drag-handle-grab')} {
        cursor: grab;
      }
      ${c('drag-handle-grabbing')} {
        cursor: grabbing;
      }
    `,
  },
});
