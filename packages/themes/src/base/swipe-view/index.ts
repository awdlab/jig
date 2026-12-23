import { createThemePart, css } from '@awdlab/jig-themes/api';
import { swipeViewControlTemplate } from '@awdlab/jig-themes/templates/swipe-view';

export const swipeViewStyles = createThemePart({
  controlTemplate: swipeViewControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('root')} {
        display: flex;
        flex-direction: column;
        position: relative;
        min-width: 0;
        overflow-x: clip;
        &:not([data-disabled]) {
          touch-action: pan-y pinch-zoom;
        }
        /* a taller neighbour would cover what follows the view */
        &[data-moving] {
          overflow: clip;
        }
        &[data-moving] ${c('track')} {
          will-change: translate;
        }
      }
      ${c('track')} {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        position: relative;
        min-width: 0;
        min-height: 0;
        transition: translate
          min(var(--jig-swipe-view-duration, 250ms), var(--_swipe-view-limit, 10s))
          var(--jig-swipe-view-easing, cubic-bezier(0.25, 0.75, 0.4, 1));
      }
      ${c('page')} {
        flex: 1 1 auto;
        position: relative;
        min-width: 0;
        min-height: 0;
        outline-offset: -2px;
        &[inert] {
          position: absolute;
          inset-block: 0;
          width: 100%;
        }
      }
    `,
  },
});
