import { createThemePart, css } from '@awdlab/jig-themes/api';
import { editInplaceStyles as baseEditInplaceStyles } from '@awdlab/jig-themes/base/edit-inplace';
import { colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/nova/base';
import { editInplaceControlTemplate } from '@awdlab/jig-themes/templates/edit-inplace';

export const editInplaceStyles = createThemePart({
  controlTemplate: editInplaceControlTemplate,
  base: baseEditInplaceStyles,
  dependencies: [sizesTemplate, colorsTemplate],
  root: {
    css: ({ c, d, v }) => css`
      ${c('default-display')} {
        /* No border compensation needed: the inplace display carries a transparent border
           matching the field's, so both modes already share a box model. */
        padding: 0;
      }
      ${c('root')} {
        display: inline-block;
      }
      ${c('default-fallback-display')} {
        font-style: italic;
      }

      ${c('readonly')} ${d('inplace', 'display')} {
        cursor: default;
        &:hover,
        &:active,
        &:focus-visible {
          background-color: transparent;
        }
      }
      ${c('disabled')} ${d('inplace', 'display')} {
        cursor: default;
        color: ${v('color.disabled.text')};
        &:hover,
        &:active,
        &:focus-visible {
          background-color: transparent;
        }
      }
      ${c('invalid')} {
        ${d('inplace', 'display')} {
          color: ${v('color.error.500')};
        }
        &${c('disabled')} ${d('inplace', 'display')} {
          color: ${v('color.error.200')};
        }
      }
    `,
  },
});
