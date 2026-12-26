import { createThemePart, css } from '@awdlab/jig-themes/api';
import { dialogStyles as baseDialogStyles } from '@awdlab/jig-themes/base/dialog';
import {
  animationTemplate,
  backdropTemplate,
  colorsTemplate,
  fontTemplate,
  shadowTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { dialogControlTemplate } from '@awdlab/jig-themes/templates/dialog';

const SCALE_AMOUNT = 0.95;
const SLIDE_AMOUNT = '40px';

export const dialogStyles = createThemePart({
  controlTemplate: dialogControlTemplate,
  base: baseDialogStyles,
  dependencies: [
    colorsTemplate,
    sizesTemplate,
    fontTemplate,
    shadowTemplate,
    animationTemplate,
    backdropTemplate,
  ],
  root: {
    css: ({ v, c, d }) => css`
      ${c('wrapper')} {
        background-color: ${v('color.background')};
        border: 1px solid ${v('color.border')};
        border-radius: ${v('size.rounded.xl')};
        padding: ${v('size.padding.lg')};
        box-shadow: ${v('shadow.lg')};
        opacity: 0;
        transform: scale(${SCALE_AMOUNT});
        transition:
          opacity ${v('anim.time.snappyFade')} ${v('anim.ease.fade')},
          transform ${v('anim.time.snappyFade')} ${v('anim.ease.fade')},
          display calc(${v('anim.time.snappyFade')} + 10ms) allow-discrete,
          overlay calc(${v('anim.time.snappyFade')} + 10ms) allow-discrete;
      }
      ${c('wrapper')}[open],
      ${c('wrapper')}:popover-open {
        opacity: 1;
        transform: scale(1);
        @starting-style {
          opacity: 0;
          transform: scale(${SCALE_AMOUNT});
        }
      }
      ${c('wrapper')}[data-fullscreen] {
        border: none;
        border-radius: 0;
        box-shadow: none;
        padding: max(${v('size.padding.lg')}, env(safe-area-inset-top))
          max(${v('size.padding.lg')}, env(safe-area-inset-right))
          max(${v('size.padding.lg')}, env(safe-area-inset-bottom))
          max(${v('size.padding.lg')}, env(safe-area-inset-left));
        transform: translateY(${SLIDE_AMOUNT});
        transition-duration:
          ${v('anim.time.fade')}, ${v('anim.time.fade')}, calc(${v('anim.time.fade')} + 10ms),
          calc(${v('anim.time.fade')} + 10ms);
        &[open],
        &:popover-open {
          transform: none;
          @starting-style {
            transform: translateY(${SLIDE_AMOUNT});
          }
        }
      }
      ${c('modal')} {
        &::backdrop {
          background-color: transparent;
          backdrop-filter: blur(0);
          transition:
            background-color ${v('anim.time.snappyFade')} ${v('anim.ease.fade')},
            backdrop-filter ${v('anim.time.snappyFade')} ${v('anim.ease.fade')};
        }
        &[open]::backdrop {
          background-color: ${v('backdrop.scrim')};
          backdrop-filter: ${v('backdrop.blur.md')};
          @starting-style {
            background-color: transparent;
            backdrop-filter: blur(0);
          }
        }
      }
      ${c('header')} {
        gap: ${v('size.padding.sm')};
        padding-bottom: ${v('size.padding.lg')};
      }
      ${c('default-header')} {
        font-weight: 600;
        font-size: ${v('font.size.2xl')};
        margin: 0;
      }
      ${c('footer')} {
        padding-top: ${v('size.padding.lg')};
      }
      ${c('default-footer')} {
        gap: ${v('size.padding.sm')};
      }
    `,
  },
});
