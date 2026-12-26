import { createThemePart, css } from '@awdlab/jig-themes/api';
import { filterBuilderStyles as baseFilterBuilderStyles } from '@awdlab/jig-themes/base/filter-builder';
import { animationTemplate, colorsTemplate, sizesTemplate } from '@awdlab/jig-themes/shade/base';
import { filterBuilderControlTemplate } from '@awdlab/jig-themes/templates/filter-builder';

export const filterBuilderStyles = createThemePart({
  controlTemplate: filterBuilderControlTemplate,
  base: baseFilterBuilderStyles,
  dependencies: [colorsTemplate, sizesTemplate, animationTemplate],
  root: {
    // color.border swaps automatically between schemes, so no separate dark block is needed.
    css: ({ v, c, d }) => css`
      ${c('icon')} {
        cursor: pointer;
      }
      ${c('popover-content')} {
        padding: ${v('size.padding.lg')};
        gap: ${v('size.padding.md')};
      }
      ${c('rows')} {
        gap: ${v('size.padding.sm')};
      }
      ${c('row')} {
        gap: ${v('size.padding.sm')};
        flex-wrap: nowrap;
      }
      ${d('property')},
      ${d('operator')} {
        flex: 0 1 auto;
        min-width: 0;
      }
      ${d('value')} {
        flex: 1 1 0;
        min-width: 80px;
      }
      ${d('remove-btn')} {
        flex: 0 0 auto;
      }
      ${c('condition-divider')} {
        gap: ${v('size.padding.sm')};
        padding: ${v('size.padding.sm')} 0;
        font-size: 0.75rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: ${v('color.muted.foreground')};
        cursor: pointer;
        transition: color ${v('anim.time.snappyFade')} ease;
      }
      ${c('condition-divider')}:hover {
        color: ${v('color.foreground')};
      }
      ${c('condition-divider')}::before, ${c('condition-divider')}::after {
        background: ${v('color.border')};
      }
      ${c('footer')} {
        padding-top: ${v('size.padding.md')};
        border-top: 1px solid ${v('color.border')};
        gap: ${v('size.padding.sm')};
      }
      ${c('footer-actions')} {
        gap: ${v('size.padding.sm')};
      }
      ${c('active-indicator')} {
        top: -2px;
        inset-inline-end: -2px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: ${v('color.primary.base')};
      }
      ${c('summary')} {
        padding-inline-end: ${v('size.padding.sm')};
      }
      ${c('inline')} {
        display: flex;
        flex-direction: column;
        gap: ${v('size.padding.md')};
      }
    `,
  },
});
