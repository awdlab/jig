import { createThemePart, css } from '@awdlab/jig-themes/api';
import { boardStyles as baseBoardStyles } from '@awdlab/jig-themes/base/board';
import {
  animationTemplate,
  colorsTemplate,
  focusRing,
  focusRingStyles,
  fontTemplate,
  shadowTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/shade/base';
import { boardControlTemplate } from '@awdlab/jig-themes/templates/board';

export const boardStyles = createThemePart({
  controlTemplate: boardControlTemplate,
  base: baseBoardStyles,
  dependencies: [animationTemplate, colorsTemplate, fontTemplate, shadowTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${c('board')} {
        --board-gap: ${v('size.padding.md')};
        --board-column-width: 17rem;
        font-size: ${v('font.size.sm')};
        color: ${v('color.foreground')};
        overscroll-behavior-x: contain;
        &[data-dragging] {
          scroll-snap-type: none;
        }
        @media (max-width: 640px) {
          --board-column-width: 85%;
          scroll-snap-type: x mandatory;
        }
      }
      ${c('column')} {
        background: ${v('color.muted.base')};
        border-radius: ${v('size.rounded.lg')};
        outline: 2px solid transparent;
        outline-offset: -2px;
        @media (max-width: 640px) {
          scroll-snap-align: start;
        }
        &[data-drop-target] {
          outline-color: color-mix(in srgb, ${v('color.ring')} 60%, transparent);
        }
        &[data-over-limit] {
          outline-color: color-mix(in srgb, ${v('color.destructive.base')} 45%, transparent);
        }
        &[data-dragging] {
          opacity: 0.5;
        }
      }
      ${c('column-header')} {
        gap: ${v('size.padding.md')};
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        font-weight: ${v('font.weight.medium')};
        &[data-movable]:hover {
          background: color-mix(in srgb, ${v('color.foreground')} 5%, transparent);
          border-radius: ${v('size.rounded.lg')} ${v('size.rounded.lg')} 0 0;
        }
      }
      ${c('column-handle')} {
        margin-inline-start: calc(${v('size.padding.sm')} * -1);
        border-radius: ${v('size.rounded.md')};
        color: ${v('color.muted.foreground')};
        &:hover {
          background: color-mix(in srgb, ${v('color.foreground')} 8%, transparent);
          color: ${v('color.foreground')};
        }
        ${focusRing(v)}
      }
      ${c('column')}[data-grabbed] {
        ${focusRingStyles(v)}
      }
      ${c('column-title')} {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      ${c('column-count')} {
        flex: none;
        color: ${v('color.muted.foreground')};
        font-size: ${v('font.size.xs')};
        font-variant-numeric: tabular-nums;
      }
      ${c('column')}[data-over-limit] ${c('column-count')} {
        color: ${v('color.destructive.base')};
        font-weight: ${v('font.weight.semibold')};
      }
      ${c('column-body')} {
        padding: 3px ${v('size.padding.md')} ${v('size.padding.sm')};
      }
      ${c('show-more')} {
        margin: 0 ${v('size.padding.md')} ${v('size.padding.sm')};
      }
      ${c('column-footer')} {
        padding: 0 ${v('size.padding.md')} ${v('size.padding.md')};
      }
      ${c('card')}, ${c('ghost')}[data-kind='card'] {
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        background: ${v('color.background')};
        border: 1px solid ${v('color.border')};
        border-radius: ${v('size.rounded.md')};
        color: ${v('color.foreground')};
      }
      ${c('card')} {
        --shade-shadow: 0 0 #0000;
        transition: border-color ${v('anim.time.snappyFade')} ${v('anim.ease.snappyFade')};
        &:hover {
          border-color: color-mix(in srgb, ${v('color.foreground')} 25%, ${v('color.border')});
        }
        ${focusRing(v)}
        &[data-dragging] {
          opacity: 0.4;
          border-style: dashed;
        }
        &[data-grabbed] {
          --shade-shadow: ${v('shadow.lg')};
          ${focusRingStyles(v)}
        }
      }
      ${c('board')}[data-readonly] ${c('card')} {
        cursor: pointer;
      }
      ${c('drop-indicator')} {
        color: ${v('color.primary.base')};
        &::after {
          border-radius: ${v('size.rounded.full')};
        }
      }
      ${c('ghost')} {
        opacity: 0.95;
        cursor: grabbing;
        box-shadow: ${v('shadow.lg')};
        &[data-kind='column'] {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: ${v('size.padding.md')};
          padding: ${v('size.padding.md')} ${v('size.padding.lg')};
          background: ${v('color.muted.base')};
          border-radius: ${v('size.rounded.lg')};
          font-weight: ${v('font.weight.medium')};
        }
      }
      ${c('add-card')}, ${c('add-column')} {
        display: block;
        padding: ${v('size.padding.sm')} ${v('size.padding.md')};
        background: transparent;
        border: none;
        border-radius: ${v('size.rounded.md')};
        color: ${v('color.muted.foreground')};
        font: inherit;
        text-align: start;
        cursor: pointer;
        &:hover {
          background: color-mix(in srgb, ${v('color.foreground')} 6%, transparent);
          color: ${v('color.foreground')};
        }
        ${focusRing(v)}
      }
      ${c('add-card')} {
        margin: 0 ${v('size.padding.md')} ${v('size.padding.md')};
      }
      ${c('add-column')} {
        flex: 0 0 var(--board-column-width);
        align-self: flex-start;
        padding: ${v('size.padding.md')} ${v('size.padding.lg')};
        border-radius: ${v('size.rounded.lg')};
      }
    `,
  },
});
