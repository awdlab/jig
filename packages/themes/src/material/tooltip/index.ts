import { createThemePart, css } from '@awdlab/jig-themes/api';
import { tooltipStyles as baseTooltipStyles } from '@awdlab/jig-themes/base/tooltip';
import {
  animationTemplate,
  colorsTemplate,
  fontTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/material/base';
import { tooltipControlTemplate } from '@awdlab/jig-themes/templates/tooltip';

export const tooltipStyles = createThemePart({
  controlTemplate: tooltipControlTemplate,
  base: baseTooltipStyles,
  dependencies: [animationTemplate, colorsTemplate, fontTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('content')} {
        background: ${v('color.surface.950')};
        color: ${v('color.surface.950-contrast')};
        border-radius: ${v('size.rounded.sm')};
        padding: ${v('size.padding.sm')} ${v('size.padding.md')};
        font-size: ${v('font.size.xs')};
        white-space: pre-line;
      }

      ${c('with-arrow')} {
        --arrow-width: 16px;
        &::before {
          background: ${v('color.surface.950')};
        }
      }

      ${c('root')}:popover-open {
        animation: jig-tooltip-fade-in ${v('anim.time.fade')} ${v('anim.ease.fade')} forwards;
      }

      ${c('closing')}:popover-open {
        animation: jig-tooltip-fade-out ${v('anim.time.fade')} ${v('anim.ease.fade')} forwards;
      }

      @keyframes jig-tooltip-fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      @keyframes jig-tooltip-fade-out {
        from {
          opacity: 1;
        }
        to {
          opacity: 0;
        }
      }
    `,
  },
});
