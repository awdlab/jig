import { createThemePart, css } from '@awdlab/jig-themes/api';
import { hintStyles as baseHintStyles } from '@awdlab/jig-themes/base/hint';
import {
  animationTemplate,
  colorsTemplate,
  fontTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { hintControlTemplate } from '@awdlab/jig-themes/templates/hint';

export const hintStyles = createThemePart({
  controlTemplate: hintControlTemplate,
  base: baseHintStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate, animationTemplate],
  root: {
    // The neutral `default` kind is muted body text; the semantic kinds pull the
    // matching palette. `700` self-adjusts across modes (nova reverses palettes in
    // dark mode, so `700` resolves to a light tone that reads on dark backgrounds).
    css: ({ v, c }) => css`
      ${c('root')} {
        color: color-mix(in srgb, ${v('color.text')} 60%, transparent);
        font-size: ${v('font.size.xs')};
        /* Hints sit under the control they describe: a small gap plus a normal line box keeps
           them from hugging the field (a line-height equal to the font size clamps to the glyphs). */
        line-height: 1.4;
        margin-top: ${v('size.padding.sm')};
        transition:
          grid-template-rows ${v('anim.time.fade')} ease-in-out,
          margin ${v('anim.time.fade')} ease-in-out;
      }

      ${c('icon')} {
        color: inherit;
        font-size: 0.85rem;
      }

      ${c('kind-info')} {
        color: ${v('color.info.700')};
      }

      ${c('kind-success')} {
        color: ${v('color.success.700')};
      }

      ${c('kind-warning')} {
        color: ${v('color.warning.700')};
      }

      ${c('kind-error')} {
        color: ${v('color.error.700')};
      }
    `,
  },
});
