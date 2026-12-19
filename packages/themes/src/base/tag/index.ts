import { createThemePart, css } from '@awdlab/jig-themes/api';
import { tagControlTemplate } from '@awdlab/jig-themes/templates/tag';

export const tagStyles = createThemePart({
  controlTemplate: tagControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('root')} {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        white-space: nowrap;
      }

      ${c('icon')} {
        flex-shrink: 0;
      }

      ${c('content')} {
        flex-grow: 1;
        font-family: inherit;
      }
    `,
  },
});
