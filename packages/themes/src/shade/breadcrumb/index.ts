import { createThemePart, css } from '@awdlab/jig-themes/api';
import { breadcrumbStyles as baseBreadcrumbStyles } from '@awdlab/jig-themes/base/breadcrumb';
import {
  animationTemplate,
  colorsTemplate,
  fontTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/shade/base';
import { breadcrumbControlTemplate } from '@awdlab/jig-themes/templates/breadcrumb';

export const breadcrumbStyles = createThemePart({
  controlTemplate: breadcrumbControlTemplate,
  base: baseBreadcrumbStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate, animationTemplate],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        gap: ${v('size.padding.md')};
        font-size: ${v('font.size.sm')};
        ${d('item-view')} {
          gap: ${v('size.padding.md')};
        }
      }
      ${c('separator')} {
        color: ${v('color.muted.foreground')};
        jig-icon {
          margin-inline-start: 0.5rem;
          font-size: ${v('font.size.xs')};
        }
      }
      ${c('item')},
      ${c('overflow')} {
        cursor: default;
        color: ${v('color.muted.foreground')};
        transition: color ${v('anim.time.fade')};
        background: transparent;
        border: none;
        padding: 0;
        font-size: inherit;
      }
      ${c('item-clickable')},
      ${c('overflow')} {
        cursor: pointer;
        &:hover {
          color: ${v('color.foreground')};
        }
      }
      ${c('item')}:last-child {
        color: ${v('color.foreground')};
        font-weight: ${v('font.weight.medium')};
      }
    `,
  },
});
