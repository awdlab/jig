import { keepSpaces } from './html';
import { DEFAULT_EDITOR_TOOLS, starterKitOptions } from './tools';

import type { EditorFeature } from './tools';
import type { EditorState } from '@tiptap/pm/state';

/** The lazily loaded Tiptap modules the Markdown format is built from. */
export interface MarkdownModules {
  core: typeof import('@tiptap/core');
  starterKit: typeof import('@tiptap/starter-kit');
  markdown: typeof import('@tiptap/markdown');
}

/** Converts between the document and its value in Markdown. */
export interface MarkdownFormat {
  /** The HTML of `markdown` with all formatting, as Tiptap drops the text of Markdown it has no extension for. */
  toHtml(markdown: string): string;
  fromState(state: EditorState): string;
}

export function createMarkdownFormat({
  core: { getHTMLFromFragment, getSchema },
  starterKit: { StarterKit },
  markdown: { MarkdownManager },
}: MarkdownModules): MarkdownFormat {
  const kit = StarterKit.extend({
    addExtensions() {
      return (this.parent?.() ?? []).map(extension =>
        extension.name === 'paragraph'
          ? extension.extend({
              renderMarkdown(node, helpers, context) {
                return escapeLineStarts(this.parent?.(node, helpers, context) ?? '');
              },
            })
          : extension
      );
    },
  }).configure(starterKitOptions(new Set(DEFAULT_EDITOR_TOOLS as readonly EditorFeature[])));
  const schema = getSchema([kit]);
  const manager = new MarkdownManager({ extensions: [kit] });

  return {
    toHtml: markdown =>
      getHTMLFromFragment(schema.nodeFromJSON(manager.parse(markdown)).content, schema),
    fromState: state => manager.serialize(keepSpaces(state).toJSON()),
  };
}

/** Escapes list markers, headings and rules at the start of a line, which Tiptap leaves as they are. */
function escapeLineStarts(markdown: string): string {
  return markdown
    .replace(/^(\d+|[a-z]{1,2}|[ivxlcdm]+)(?=[.)](\s|$))/gim, '$1\\')
    .replace(/^(?=[-+](\s|$)|#{1,6}(\s|$)|[-=][-= ]*$)/gm, '\\');
}
