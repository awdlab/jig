import { createThemePart, css } from '@awdlab/jig-themes/api';
import { dropdownListControlTemplate } from '@awdlab/jig-themes/templates/dropdown-list';

export const dropdownListStyles = createThemePart({
  controlTemplate: dropdownListControlTemplate,
  dependencies: [],
  root: {
    css: ({ c, d }) => css`
      ${c('content')} {
        height: 100%;
        display: flex;
        flex-direction: column;
      }
      /* No projected header or footer means no gap around the list. */
      ${c('header')}:empty,
      ${c('footer')}:empty {
        display: none;
      }
      ${c('root')} ${d('popover', 'content')} {
        padding: 0;
      }
      /* The popover content is the frame: the list follows its rounding and paints nothing of its own. */
      ${c('root')} ${d('popover', 'content')} > *,
      ${c('content')} {
        border-radius: inherit;
      }
      ${c('root')} ${d('list-box')} {
        border-width: 0;
        border-radius: inherit;
        background: transparent;
        box-shadow: none;
      }
    `,
  },
});
