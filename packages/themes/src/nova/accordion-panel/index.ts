import { createThemePart, css } from '@awdlab/jig-themes/api';
import { accordionPanelStyles as baseAccordionPanelStyles } from '@awdlab/jig-themes/base/accordion-panel';
import {
  animationTemplate,
  colorsTemplate,
  controlRing,
  fontTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { accordionPanelControlTemplate } from '@awdlab/jig-themes/templates/accordion-panel';

export const accordionPanelStyles = createThemePart({
  controlTemplate: accordionPanelControlTemplate,
  base: baseAccordionPanelStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate, animationTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        --icon-size: 14px;
        &:not(:last-child) {
          border-bottom: 1px solid ${v('color.border')};
        }
      }
      ${c('content-expander')} {
        color: ${v('color.text')};
        transition: grid-template-rows ${v('anim.time.fade')} ease-in-out;
      }
      ${c('content')} {
        color: ${v('color.surface.700')};
        jig-defer {
          padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        }
      }
      ${c('header')} {
        background: transparent;
        border: none;
        padding: 0;
        cursor: pointer;
        user-select: none;
        transition: background-color ${v('anim.time.fade')} ease-in-out;
        jig-icon {
          color: ${v('color.surface.600')};
          margin: 0 ${v('size.padding.md')};
          transition: color ${v('anim.time.fade')} ease-in-out;
        }
        /* The accordion clips to its rounded corners, so the ring is drawn inside the header. */
        &:focus-visible {
          outline: ${controlRing(v)};
          outline-offset: -2px;
        }
      }
      /* The outer headers carry the accordion's corner radius, so their fill and their inset
         ring follow the clipped curve instead of being cut off at the corners. The last header
         only sits on the bottom edge while its panel is collapsed. */
      ${c('root')}:first-child ${c('header')} {
        border-start-start-radius: ${v('size.rounded.lg')};
        border-start-end-radius: ${v('size.rounded.lg')};
      }
      ${c('root')}:last-child ${c('header')}:not(${c('header-expanded')}) {
        border-end-start-radius: ${v('size.rounded.lg')};
        border-end-end-radius: ${v('size.rounded.lg')};
      }
      /* Expanded panels get a tinted, accent-coloured header. */
      ${c('header-expanded')} {
        background: ${v('color.surface.50')};
        ${c('header-text')}, jig-icon {
          color: ${v('color.primary.600')};
        }
      }
      /* Hover tints the row: the resting text is already the darkest tone, so a colour-only
         hover would have to go lighter and read as dimming. */
      ${c('root')} ${c('header')}:hover:not(${c('header-disabled')}) {
        background: ${v('color.surface.100')};
      }
      ${c('header-disabled')}, ${c('header-disabled')}:hover {
        cursor: default;
        ${c('header-text')} {
          color: ${v('color.surface.300')};
        }
        jig-icon {
          color: ${v('color.surface.300')};
        }
      }
      ${c('header-text')} {
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        font-weight: ${v('font.weight.semibold')};
        color: ${v('color.text')};
        transition: color ${v('anim.time.fade')} ease-in-out;
      }
    `,
  },
});
