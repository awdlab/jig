import { createThemePart, css } from '@awdlab/jig-themes/api';
import { ratingStyles as baseRatingStyles } from '@awdlab/jig-themes/base/rating';
import { colorsTemplate, focusRing, sizesTemplate } from '@awdlab/jig-themes/material/base';
import { ratingControlTemplate } from '@awdlab/jig-themes/templates/rating';

export const ratingStyles = createThemePart({
  controlTemplate: ratingControlTemplate,
  base: baseRatingStyles,
  dependencies: [colorsTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        --icon-size: 1.5rem;
        font-size: var(--icon-size);
        color: ${v('color.surface.300')};
        cursor: pointer;
      }
      ${c('full')} {
        color: ${v('color.primary.500')};
      }
      ${c('root')}:focus-visible {
        outline: none;
        ${c('symbol')} {
          ${focusRing(v)}
          border-radius: ${v('size.rounded.sm')};
        }
      }
      ${c('invalid')} {
        color: ${v('color.error.200')};
        ${c('full')} {
          color: ${v('color.error.500')};
        }
      }
      ${c('readonly')}, ${c('disabled')} {
        cursor: default;
      }
      ${c('disabled')} {
        opacity: 0.6;
      }
    `,
  },
});
