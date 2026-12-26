import { createThemePart, css } from '@awdlab/jig-themes/api';
import { inplaceStyles as baseInplaceStyles } from '@awdlab/jig-themes/base/inplace';
import {
  animationTemplate,
  colorsTemplate,
  focusRing,
  sizesTemplate,
} from '@awdlab/jig-themes/material/base';
import { inplaceControlTemplate } from '@awdlab/jig-themes/templates/inplace';

export const inplaceStyles = createThemePart({
  controlTemplate: inplaceControlTemplate,
  base: baseInplaceStyles,
  dependencies: [sizesTemplate, colorsTemplate, animationTemplate],
  root: {
    css: ({ v, c }) => css`
      /* No color axis here, so the state layer overlays plain on-surface text
         color rather than a --theme-color-*. */
      ${c('display')} {
        padding: ${v('size.padding.sm')} ${v('size.padding.md')};
        cursor: pointer;
        background-color: transparent;
        border: none;
        border-radius: ${v('size.rounded.lg')};
        transition: background-color ${v('anim.time.snappyFade')} ease;
        &:hover {
          background-color: color-mix(in srgb, ${v('color.text')} 8%, transparent);
        }
        &:active {
          background-color: color-mix(in srgb, ${v('color.text')} 12%, transparent);
        }
        &:focus-visible {
          background-color: transparent;
          ${focusRing(v)}
        }
      }
    `,
  },
});
