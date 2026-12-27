import { createThemePart, css } from '@awdlab/jig-themes/api';
import { buttonStyles as baseButtonStyles } from '@awdlab/jig-themes/base/button';
import {
  animationTemplate,
  colorsTemplate,
  focusRing,
  focusRingSetup,
  fontTemplate,
  shadowTemplate,
  sizesTemplate,
  slotColors,
} from '@awdlab/jig-themes/shade/base';
import { buttonControlTemplate } from '@awdlab/jig-themes/templates/button';

export const buttonStyles = createThemePart({
  controlTemplate: buttonControlTemplate,
  base: baseButtonStyles,
  dependencies: [animationTemplate, colorsTemplate, fontTemplate, shadowTemplate, sizesTemplate],
  root: {
    css: ({ v, c }) => css`
      ${slotColors(c, v)}

      ${c('root')} {
        /* focus-ring contract (see focusRingSetup): kinds override --shade-shadow / --shade-ring */
        ${focusRingSetup(v)}
        box-sizing: border-box;
        /* transparent border keeps bordered (outline) and borderless kinds pixel-identical */
        border: 1px solid transparent;
        border-radius: ${v('size.rounded.md')};
        font-size: ${v('font.size.sm')};
        font-weight: ${v('font.weight.medium')};
        padding: ${v('size.padding.md')} ${v('size.padding.xl')};
        gap: ${v('size.padding.sm')};
        justify-content: center;
        cursor: pointer;
        box-shadow: var(--shade-shadow);
        transition-property: color, background-color, border-color, box-shadow, transform;
        transition-duration: ${v('anim.time.snappyFade')};
        transition-timing-function: ${v('anim.ease.snappyFade')};
        ${focusRing(v)}
        /* universal tactile press feedback for every kind */
        &:active:not(:disabled) {
          transform: scale(0.97);
        }
        &:disabled {
          cursor: default;
          opacity: 0.5;
        }
      }

      /* One-line buttons share the field height and grow with a wrapping label; inline, link and icon buttons size to content. */
      ${c('root')}:not(${c('inline')}):not(${c('kind-link')}):not(${c('kind-icon')}) {
        /* Not auto, so a flex row cannot stretch the button. */
        height: fit-content;
        min-height: ${v('size.height.control')};
        padding-block: 0.125rem;
      }

      /* Shared kind vocabulary across all themes: primary | secondary | text | icon | link.
       * 'destructive' is NOT a kind — it is a color slot (color="destructive"); a destructive
       * button is kind="primary" color="destructive", which retints --theme-bg/--theme-fg. */

      /* primary — filled. Shifts the background toward its OWN foreground on hover/active: an
       * opaque tonal change that stays visible whether the button is dark (zinc primary) or a
       * light color slot on a white page, unlike mixing toward transparent. */
      ${c('kind-primary')} {
        --btn-bg: var(--theme-bg, ${v('color.primary.base')});
        --btn-fg: var(--theme-fg, ${v('color.primary.foreground')});
        --shade-shadow: ${v('shadow.sm')};
        background: var(--btn-bg);
        color: var(--btn-fg);
        &:hover:not(:disabled) {
          background: color-mix(in srgb, var(--btn-bg) 88%, var(--btn-fg));
        }
        &:active:not(:disabled) {
          background: color-mix(in srgb, var(--btn-bg) 78%, var(--btn-fg));
        }
      }

      /* secondary — outline (shadcn 'outline'): bordered, transparent fill, hover accent. */
      ${c('kind-secondary')} {
        --shade-shadow: ${v('shadow.sm')};
        border-color: ${v('color.border')};
        background: ${v('color.background')};
        &:hover:not(:disabled) {
          background: ${v('color.accent.base')};
          color: ${v('color.accent.foreground')};
        }
        &:active:not(:disabled) {
          background: color-mix(in srgb, ${v('color.accent.base')} 82%, ${v('color.foreground')});
        }
        &:focus-visible {
          border-color: ${v('color.ring')};
        }
      }

      /* text — ghost (shadcn 'ghost'): no border/fill, hover accent. */
      ${c('kind-text')} {
        background: transparent;
        &:hover:not(:disabled) {
          background: ${v('color.accent.base')};
          color: ${v('color.accent.foreground')};
        }
        &:active:not(:disabled) {
          background: color-mix(in srgb, ${v('color.accent.base')} 82%, ${v('color.foreground')});
        }
      }

      /* Icon-only kind used by built-in controls; it must define --padding for the paginator's inline widths. */
      ${c('kind-icon')} {
        --padding: ${v('size.padding.md')};
        background: transparent;
        padding: var(--padding);
        width: calc(1em + 2 * var(--padding));
        height: calc(1em + 2 * var(--padding));
        display: flex;
        align-items: center;
        justify-content: center;
        &:hover:not(:disabled) {
          background: ${v('color.accent.base')};
          color: ${v('color.accent.foreground')};
        }
        &:active:not(:disabled) {
          background: color-mix(in srgb, ${v('color.accent.base')} 82%, ${v('color.foreground')});
        }
      }

      ${c('kind-link')} {
        /* slot base color doubles as link text color */
        color: var(--theme-bg, ${v('color.primary.base')});
        text-decoration: none;
        text-underline-offset: 4px;
        &:hover:not(:disabled) {
          text-decoration: underline;
        }
        /* No press-scale on text: transform on an inline box shifts the line around it. */
        &:active:not(:disabled) {
          transform: none;
        }
        /* An inline ring must clear the text it wraps, so the link trades the boxed kinds'
           hugging shadow for an offset outline. */
        &:focus-visible {
          box-shadow: none;
          outline: 2px solid var(--shade-ring);
          outline-offset: 3px;
          border-radius: 2px;
        }
      }

      /* The surface slot's base is the page background, so a surface link takes the text color. */
      ${c('kind-link')}${c('color-surface')} {
        color: ${v('color.foreground')};
      }
    `,
  },
});
