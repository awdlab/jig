import { createThemePart, css } from '@awdlab/jig-themes/api';
import { selectStyles as baseSelectStyles } from '@awdlab/jig-themes/base/select';
import { colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { selectControlTemplate } from '@awdlab/jig-themes/templates/select';

export const selectStyles = createThemePart({
  controlTemplate: selectControlTemplate,
  base: baseSelectStyles,
  dependencies: [colorsTemplate, sizesTemplate],
  root: {
    // The trigger surface comes from the input-field part; the dropdown from list-box + popover.
    css: ({ v, c, d }) => css`
      ${c('root')} {
        --icon-size: 14px;
      }
      ${c('input')} {
        gap: ${v('size.padding.sm')};
        &:not(:has([aria-readonly])):not(:has([disabled])) {
          cursor: pointer;
        }
        &:has([aria-readonly]),
        &:has([disabled]) {
          cursor: default;
        }
      }
      ${c('root')}:has([role='combobox']:not([disabled]):not([aria-readonly='true'])) {
        cursor: pointer;
      }
      ${c('icon')} {
        color: ${v('color.muted.foreground')};
        cursor: pointer;
      }
      ${c('filter-icon')} {
        color: ${v('color.muted.foreground')};
      }
      ${c('input-editable')} {
        cursor: text;
      }
      ${d('filter')} {
        margin: ${v('size.padding.md')};
      }
    `,
  },
});
