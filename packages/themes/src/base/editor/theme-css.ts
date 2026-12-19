import { css } from '@awdlab/jig-themes/api';

import type { editorControlTemplate } from '@awdlab/jig-themes/templates/editor';

type EditorClass = (typeof editorControlTemplate)['classNames'][number];
type EditorDependency = 'toolbar' | 'tool' | 'link-field';

/** The resolved theme values the shared editor styles are built from. */
export type EditorThemeTokens = {
  background: string;
  text: string;
  muted: string;
  line: string;
  /** Faint fill: code, quotes, the toolbar. */
  subtle: string;
  /** Active tool and link colour. */
  accent: string;
  accentText: string;
  danger: string;
  ring: string;
  radius: string;
  padSm: string;
  padMd: string;
  padLg: string;
  fontSm: string;
  fontMd: string;
  weightSemibold: string;
};

/** The editor's themed CSS from a theme's tokens; each theme may append its own refinements. */
export function editorThemeCss(
  c: (name: EditorClass) => string,
  d: (name: EditorDependency) => string,
  t: EditorThemeTokens
): string {
  return css`
    ${c('root')} {
      border: 1px solid ${t.line};
      border-radius: ${t.radius};
      background: ${t.background};
      color: ${t.text};
      font-size: ${t.fontMd};
      overflow: clip;
      transition:
        border-color 0.15s ease,
        box-shadow 0.15s ease;
      &:focus-within {
        border-color: ${t.ring};
        box-shadow: 0 0 0 3px color-mix(in srgb, ${t.ring} 28%, transparent);
      }
    }
    ${c('invalid')} {
      border-color: ${t.danger};
      &:focus-within {
        border-color: ${t.danger};
        box-shadow: 0 0 0 3px color-mix(in srgb, ${t.danger} 28%, transparent);
      }
    }
    ${c('disabled')} {
      opacity: 0.6;
      background: ${t.subtle};
    }
    ${c('readonly')} {
      background: ${t.subtle};
      &:focus-within {
        border-color: ${t.line};
        box-shadow: none;
      }
    }
    ${d('toolbar')} {
      padding: ${t.padSm};
      border-bottom: 1px solid ${t.line};
      background: ${t.subtle};
      & > div[jigrovinggroup] {
        gap: 0.25rem;
        padding: 0;
        border: 0;
        border-radius: 0;
        background: none;
      }
    }
    ${d('tool')} {
      font-size: 1.25rem;
      line-height: 2.25rem;
      border-radius: calc(${t.radius} - 2px);
    }
    /* Outside the editor the toolbar carries its own frame. */
    ${d('toolbar')}[data-detached] {
      border: 1px solid ${t.line};
      border-radius: ${t.radius};
    }
    /* Scoped under the toolbar to outrank the icon button's own resting and hover fills. */
    ${d('toolbar')} ${d('tool')} {
      &:hover:not(:disabled) {
        background: color-mix(in srgb, ${t.text} 8%, transparent);
        color: ${t.text};
      }
      &[aria-pressed='true'] {
        background: color-mix(in srgb, ${t.accent} 16%, transparent);
        color: ${t.accentText};
      }
      &:disabled {
        opacity: 0.4;
      }
    }
    ${c('separator')} {
      width: 1px;
      height: 1.5rem;
      margin-inline: ${t.padSm};
      background: ${t.line};
    }
    ${c('editable')} {
      padding: ${t.padLg} calc(${t.padLg} * 1.25);
      line-height: 1.65;
      & > * + * {
        margin-top: 0.75em;
      }
      h1,
      h2,
      h3 {
        line-height: 1.25;
        font-weight: ${t.weightSemibold};
        letter-spacing: -0.01em;
      }
      h1 {
        font-size: 1.75em;
      }
      h2 {
        font-size: 1.4em;
      }
      h3 {
        font-size: 1.15em;
      }
      ul,
      ol {
        padding-inline-start: 1.5rem;
      }
      ul {
        list-style: disc;
      }
      ol {
        list-style: decimal;
      }
      li::marker {
        color: ${t.muted};
      }
      blockquote {
        margin-inline: 0;
        padding-inline-start: ${t.padLg};
        border-inline-start: 3px solid color-mix(in srgb, ${t.accent} 45%, ${t.line});
        color: ${t.muted};
      }
      code {
        padding: 0.15em 0.4em;
        border: 1px solid ${t.line};
        border-radius: calc(${t.radius} - 2px);
        background: ${t.subtle};
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 0.875em;
      }
      pre {
        padding: ${t.padMd} ${t.padLg};
        border: 1px solid ${t.line};
        border-radius: ${t.radius};
        background: ${t.subtle};
        overflow-x: auto;
        code {
          padding: 0;
          border: 0;
          background: none;
        }
      }
      hr {
        margin-block: 1.25em;
        border: none;
        border-top: 1px solid ${t.line};
      }
      a {
        color: ${t.accentText};
        text-decoration: underline;
        text-decoration-color: color-mix(in srgb, ${t.accentText} 40%, transparent);
        text-underline-offset: 0.2em;
        cursor: pointer;
        &:hover {
          text-decoration-color: currentColor;
        }
      }
      .is-editor-empty:first-child::before {
        content: attr(data-placeholder);
        float: inline-start;
        height: 0;
        color: ${t.muted};
        opacity: 0.7;
        pointer-events: none;
      }
    }
    ${c('footer')} {
      padding: ${t.padSm} ${t.padLg};
      border-top: 1px solid ${t.line};
      background: ${t.subtle};
      color: ${t.muted};
      font-size: ${t.fontSm};
    }
    ${c('link-form')} {
      display: flex;
      align-items: center;
      gap: ${t.padSm};
      width: min(24rem, calc(100vw - 2rem));
      ${d('link-field')} {
        flex: 1 1 auto;
        min-width: 0;
      }
      > button {
        flex: none;
        white-space: nowrap;
      }
    }
  `;
}
