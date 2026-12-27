import { createThemePart, css } from '@awdlab/jig-themes/api';
import { switchStyles as baseSwitchStyles } from '@awdlab/jig-themes/base/switch';
import {
  animationTemplate,
  colorsTemplate,
  controlRing,
  shadowTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { switchControlTemplate } from '@awdlab/jig-themes/templates/switch';

export const switchStyles = createThemePart({
  controlTemplate: switchControlTemplate,
  base: baseSwitchStyles,
  dependencies: [colorsTemplate, sizesTemplate, animationTemplate, shadowTemplate],
  root: {
    css: ({ v, c, d }) => css`
      ${c('track')} {
        --height: 1.3125rem;
        width: 2.375rem;
        height: var(--height);
        background-color: ${v('color.surface.500')};
        border-radius: calc(var(--height) / 2);
        padding: 2px;
        transition: background-color ${v('anim.time.snappyFade')} ${v('anim.ease.snappyFade')};
      }
      ${c('input')} {
        cursor: pointer;
      }
      ${c('input')}[disabled], ${c('input')}[aria-readonly] {
        cursor: default;
      }
      ${c('thumb')} {
        height: 100%;
        aspect-ratio: 1 / 1;
        border-radius: ${v('size.rounded.full')};
        background-color: ${v('color.background')};
        box-shadow: ${v('shadow.sm')};
        transition: transform ${v('anim.time.snappyFade')} ${v('anim.ease.snappyFade')};
      }
      ${c('track-checked')} {
        background-color: ${v('color.primary.500')};
      }
      /* track width - thumb - both insets */
      ${c('track-checked')} ${c('thumb')} {
        transform: translateX(1.0625rem);
      }
      ${c('track-checked')}:dir(rtl) ${c('thumb')} {
        transform: translateX(-1.0625rem);
      }

      ${c('root')}:has(${c('input')}[disabled]) ${c('track')} {
        background-color: ${v('color.disabled.background')};
      }
      ${c('invalid')} ${c('track')} {
        background-color: ${v('color.error.500')};
      }
      ${c('invalid')}:has(${c('input')}[disabled]) ${c('track')} {
        background-color: ${v('color.error.200')};
      }
      ${c('root')}:has(${c('input')}[aria-readonly]) ${c('thumb')} {
        background-color: ${v('color.surface.200')};
      }

      ${c('root')}:has(${c('input')}:focus-visible) ${c('track')} {
        outline: ${controlRing(v)};
        outline-offset: 2px;
      }
    `,
  },
  dark: {
    /* The thumb stays light in dark mode, where the page colour is close to black. */
    css: ({ v, c }) => css`
      ${c('thumb')} {
        background-color: ${v('color.text')};
      }
      ${c('root')}:has(${c('input')}[disabled]) ${c('thumb')} {
        background-color: ${v('color.surface.400')};
      }
      ${c('root')}:has(${c('input')}[aria-readonly]) ${c('thumb')} {
        background-color: ${v('color.surface.800')};
      }
    `,
  },
});
