import { createThemePart, css } from '@awdlab/jig-themes/api';
import { toastStyles as baseToastStyles } from '@awdlab/jig-themes/base/toast';
import {
  animationTemplate,
  colorsTemplate,
  fontTemplate,
  shadowTemplate,
  sizesTemplate,
  slotColors,
} from '@awdlab/jig-themes/shade/base';
import { toastControlTemplate } from '@awdlab/jig-themes/templates/toast';

export const toastStyles = createThemePart({
  controlTemplate: toastControlTemplate,
  base: baseToastStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate, animationTemplate, shadowTemplate],
  root: {
    // Popover-surfaced card by default; a color-* class tints it (e.g. destructive toasts).
    css: ({ v, c }) => css`
      ${slotColors(c, v)}

      ${c('host')} {
        --toastGap: ${v('size.padding.md')};
        max-width: min(35rem, 100%);
        gap: var(--toastGap);
        background: transparent;
        top: ${v('size.padding.lg')};
        inset-inline-end: ${v('size.padding.lg')};
        margin-inline-start: ${v('size.padding.lg')};
        overflow: visible;
      }

      ${c('root')} {
        background: var(--theme-bg, ${v('color.popover.base')});
        color: var(--theme-fg, ${v('color.popover.foreground')});
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        border-radius: ${v('size.rounded.lg')};
        font-size: ${v('font.size.sm')};
        border: 1px solid ${v('color.border')};
        box-shadow: ${v('shadow.xl')};
      }

      ${c('default-header-text')} {
        font-weight: ${v('font.weight.semibold')};
        display: flex;
        align-items: center;
        gap: ${v('size.padding.sm')};
      }

      ${c('anim-enter')} {
        animation: ${c('anim-enter', 'animation')} ${v('anim.time.fade')} ${v('anim.ease.fade')};
      }

      @keyframes ${c('anim-enter', 'animation')} {
        from {
          transform: translateY(20%);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }

      ${c('anim-leave')} {
        /* prettier-ignore */
        animation: ${c('anim-leave', 'animation')} ${v('anim.time.snappyFade')} ${v(
          'anim.ease.snappyFade'
        )};
        /*  Make sure that when one toast is removed, the toasts below it also move up */
        & ~ * {
          /* prettier-ignore */
          animation: ${c('anim-leave', 'animation')}-after ${v('anim.time.snappyFade')} ${v(
            'anim.ease.snappyFade'
          )};
        }
      }

      @keyframes ${c('anim-leave', 'animation')} {
        0% {
          transform: translateY(0);
          opacity: 1;
        }
        75% {
          opacity: 0;
        }
        100% {
          transform: translateY(calc(-100% - var(--toastGap)));
          opacity: 0;
        }
      }
      @keyframes ${c('anim-leave', 'animation')}-after {
        0% {
          transform: translateY(0);
        }
        100% {
          transform: translateY(calc(-100% - var(--toastGap)));
        }
      }

      ${c('default-content')} {
        line-height: 1.5;
      }
    `,
  },
});
