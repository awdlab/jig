import { createThemePart, css } from '@awdlab/jig-themes/api';
import { listBoxStyles as baseListBoxStyles } from '@awdlab/jig-themes/base/list-box';
import { colorsTemplate, fontTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { listBoxControlTemplate } from '@awdlab/jig-themes/templates/list-box';

export const listBoxStyles = createThemePart({
  controlTemplate: listBoxControlTemplate,
  base: baseListBoxStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c, d }) => css`
      /* The root is the scroll port, so its padding sits inside the clip. A stuck
         group would otherwise let rows show in the band above it. */
      ${c('root')} ${d('scroller', 'item-sticky')} {
        box-shadow: 0 calc(-1 * ${v('size.padding.sm')}) 0 ${v('color.background')};
      }
      ${c('root')} {
        border-radius: ${v('size.rounded.md')};
        border: 1px solid ${v('color.border')};
        padding: ${v('size.padding.sm')};
        background: ${v('color.background')};
        color: ${v('color.foreground')};
      }
      ${c('invalid')} {
        border-color: ${v('color.destructive.base')};
      }
      ${c('item')} {
        padding: ${v('size.padding.sm')} ${v('size.padding.md')};
        border-radius: ${v('size.rounded.sm')};
        user-select: none;
        cursor: default;
        font-size: ${v('font.size.sm')};
        &:hover {
          background: ${v('color.accent.base')};
          color: ${v('color.accent.foreground')};
        }
      }
      ${c('item-highlighted')} {
        background: ${v('color.accent.base')};
        color: ${v('color.accent.foreground')};
      }
      ${c('item-selected')}:not(:has(${d('checkbox')})) {
        background: ${v('color.accent.base')};
        color: ${v('color.accent.foreground')};
        &:hover {
          background: ${v('color.accent.base')};
        }
      }
      ${c('item-disabled')} {
        opacity: 0.5;
        &:hover {
          background: transparent;
          color: inherit;
        }
      }
      ${c('group')} {
        padding: ${v('size.padding.sm')} ${v('size.padding.md')};
        font-weight: ${v('font.weight.medium')};
        color: ${v('color.muted.foreground')};
        background: ${v('color.surface.50')};
        font-size: ${v('font.size.xs')};
        cursor: default;
      }
      /* Grouped lists stack their headers while scrolling, so the chip shape goes. */
      ${c('separator')} ${c('group')} {
        border-radius: 0;
      }
      /* every group but the first opens a new section with a divider above it */
      ${c('separator')} ${c('group')}:not(:first-of-type) {
        border-top: 1px solid ${v('color.border')};
        margin-top: ${v('size.padding.sm')};
        padding-top: ${v('size.padding.md')};
      }
      ${c('default-group')},
      ${c('default-item')} {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      ${c('empty')} {
        text-align: center;
        padding: ${v('size.padding.md')};
        color: ${v('color.muted.foreground')};
      }
      ${c('root')} ${d('scroller', 'item')} {
        gap: ${v('size.padding.md')};
        align-items: center;
      }
    `,
  },
});
