import { createThemePart, css } from '@awdlab/jig-themes/api';
import { switchStyles as baseSwitchStyles } from '@awdlab/jig-themes/base/switch';
import {
  animationTemplate,
  colorsTemplate,
  focusRingStyles,
  shadowTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/shade/base';
import { switchControlTemplate } from '@awdlab/jig-themes/templates/switch';

export const switchStyles = createThemePart({
  controlTemplate: switchControlTemplate,
  base: baseSwitchStyles,
  dependencies: [animationTemplate, colorsTemplate, shadowTemplate, sizesTemplate],
  root: {
    // Geometry (track width/height, thumb travel) mirrors nova so the thumb lands correctly;
    // only the colors are restyled to shade tokens.
    css: ({ v, c }) => css`
      ${c('track')} {
        --height: 1.5rem;
        width: 3rem;
        height: var(--height);
        background-color: ${v('color.surface.400')};
        border-radius: calc(var(--height) / 2);
        padding: 4px;
        transition:
          background-color ${v('anim.time.snappyFade')} ${v('anim.ease.snappyFade')},
          padding ${v('anim.time.snappyFade')} ${v('anim.ease.snappyFade')},
          box-shadow ${v('anim.time.snappyFade')} ${v('anim.ease.snappyFade')};
      }
      ${c('input')} {
        cursor: pointer;
      }
      ${c('input')}[disabled],
      ${c('input')}[aria-readonly] {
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
        background-color: ${v('color.primary.base')};
        padding: 2px;
      }
      ${c('track-checked')} ${c('thumb')} {
        transform: translateX(1.5rem);
      }
      ${c('track-checked')}:dir(rtl) ${c('thumb')} {
        transform: translateX(-1.5rem);
      }

      ${c('invalid')} ${c('track')} {
        background-color: ${v('color.destructive.base')};
      }
      ${c('root')}:has(${c('input')}[aria-readonly]) ${c('thumb')} {
        background-color: ${v('color.surface.200')};
      }
      ${c('root')}:has(${c('input')}[disabled]) {
        opacity: 0.5;
      }

      /* focus lives on the hidden input; mirror the shared 3px ring onto the visible track */
      ${c('root')}:has(${c('input')}:focus-visible) ${c('track')} {
        ${focusRingStyles(v)}
      }
    `,
  },
  dark: {
    /* The checked track is close to white here, so only the unchecked thumb is light. */
    css: ({ v, c }) => css`
      ${c('thumb')} {
        background-color: ${v('color.foreground')};
      }
      ${c('track-checked')} ${c('thumb')} {
        background-color: ${v('color.background')};
      }
      ${c('root')}:has(${c('input')}[aria-readonly]) ${c('thumb')} {
        background-color: ${v('color.surface.600')};
      }
      ${c('root')}:has(${c('input')}[aria-readonly]) ${c('track-checked')} ${c('thumb')} {
        background-color: ${v('color.muted.base')};
      }
    `,
  },
});
