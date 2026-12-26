import { createThemePart, css } from '@awdlab/jig-themes/api';
import { drawerStyles as baseDrawerStyles } from '@awdlab/jig-themes/base/drawer';
import {
  animationTemplate,
  backdropTemplate,
  colorsTemplate,
  fontTemplate,
  shadowTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/shade/base';
import { drawerControlTemplate } from '@awdlab/jig-themes/templates/drawer';

export const drawerStyles = createThemePart({
  controlTemplate: drawerControlTemplate,
  base: baseDrawerStyles,
  dependencies: [
    colorsTemplate,
    sizesTemplate,
    fontTemplate,
    animationTemplate,
    shadowTemplate,
    backdropTemplate,
  ],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        box-shadow: ${v('shadow.xl')};
        padding: ${v('size.padding.xl')};
        gap: ${v('size.padding.md')};
        transition:
          display calc(${v('anim.time.fade')} + 10ms) allow-discrete,
          overlay calc(${v('anim.time.fade')} + 10ms) allow-discrete;
        animation: ${c('anim-in', 'animation')} ${v('anim.time.fade')} ${v('anim.ease.fade')};
        background: ${v('color.background')};
        color: ${v('color.foreground')};
        &::backdrop {
          backdrop-filter: blur(0);
          transition:
            background-color ${v('anim.time.fade')},
            backdrop-filter ${v('anim.time.fade')};
        }
        &:popover-open::backdrop {
          background-color: ${v('backdrop.scrim')};
          backdrop-filter: ${v('backdrop.blur.md')};
          @starting-style {
            background-color: transparent;
            backdrop-filter: blur(0);
          }
        }
        &:not(:popover-open) {
          animation: ${c('anim-out', 'animation')} ${v('anim.time.fade')} ${v('anim.ease.fade')}
            forwards;
        }

        &[data-position='top'] {
          --animation-y: -40px;
          --animation-x: 0;
        }
        &[data-position='end'] {
          --animation-y: 0;
          --animation-x: 40px;
        }
        &[data-position='bottom'] {
          --animation-y: 40px;
          --animation-x: 0;
        }
        &[data-position='start'] {
          --animation-y: 0;
          --animation-x: -40px;
        }
        /* The horizontal slide follows the writing direction: a start drawer always
           enters from the inline-start edge. */
        &:dir(rtl)[data-position='start'] {
          --animation-x: 40px;
        }
        &:dir(rtl)[data-position='end'] {
          --animation-x: -40px;
        }
      }
      @keyframes ${c('anim-in', 'animation')} {
        from {
          opacity: 0;
          transform: translateY(var(--animation-y)) translateX(var(--animation-x));
        }
        to {
          opacity: 1;
          transform: translateY(0) translateX(0);
        }
      }
      @keyframes ${c('anim-out', 'animation')} {
        from {
          opacity: 1;
          transform: translateY(0) translateX(0);
        }
        to {
          opacity: 0;
          transform: translateY(var(--animation-y)) translateX(var(--animation-x));
        }
      }
      ${c('default-header-text')} {
        font-weight: ${v('font.weight.semibold')};
        font-size: ${v('font.size.xl')};
      }
    `,
  },
});
