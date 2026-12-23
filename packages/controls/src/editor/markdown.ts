import { keepSpaces } from './html';
import { DEFAULT_EDITOR_TOOLS, starterKitOptions } from './tools';

import type { EditorFeature } from './tools';
import type { JSONContent, MarkdownParseHelpers, MarkdownToken } from '@tiptap/core';
import type { EditorState } from '@tiptap/pm/state';

/** The lazily loaded Tiptap modules the Markdown format is built from. */
export interface MarkdownModules {
  core: typeof import('@tiptap/core');
  starterKit: typeof import('@tiptap/starter-kit');
  markdown: typeof import('@tiptap/markdown');
}

/** Converts between the document and its value in Markdown. */
export interface MarkdownFormat {
  /** The HTML of `markdown`, so that content without a tool is stripped as it is for HTML values. */
  toHtml(markdown: string): string;
  fromState(state: EditorState): string;
}

type TableToken = MarkdownToken & { header?: MarkdownToken[]; rows?: MarkdownToken[][] };

const DELIMITED_MARKS = new Set(['bold', 'italic', 'strike']);

export function createMarkdownFormat({
  core: { getHTMLFromFragment, getSchema, Node },
  starterKit: { StarterKit },
  markdown: { MarkdownManager },
}: MarkdownModules): MarkdownFormat {
  const kit = StarterKit.extend({
    addExtensions() {
      return (this.parent?.() ?? []).map(extension => {
        switch (extension.name) {
          case 'paragraph':
            return extension.extend({
              renderMarkdown(node, helpers, context) {
                return escapeBlockStarts(
                  keepOuterBreaks(this.parent?.(node, helpers, context) ?? '')
                );
              },
            });
          case 'heading':
            return extension.extend({
              renderMarkdown(node, helpers, context) {
                const markdown = this.parent?.(node, helpers, context) ?? '';
                if (!markdown) return '#'.repeat(Number(node.attrs?.['level'] ?? 1));
                return markdown.replaceAll('  \n', '<br>').replace(/(?<= )(?=#+$)/, '\\');
              },
            });
          case 'codeBlock':
            return extension.extend({
              renderMarkdown(node, helpers, context) {
                const runs = node.content?.[0]?.text?.match(/`{3,}/g) ?? [];
                const fence = '`'.repeat(Math.max(2, ...runs.map(run => run.length)) + 1);
                const markdown = this.parent?.(node, helpers, context) ?? '';
                return fence + markdown.slice(3, -3) + fence;
              },
            });
          case 'listItem':
            return extension.extend({
              parseMarkdown(token, helpers) {
                return this.parent?.(inlineCheckbox(token), helpers) ?? [];
              },
              renderMarkdown(node, helpers, context) {
                // A marker followed by only a space isn't read as a list item.
                return (this.parent?.(node, helpers, context) ?? '').replace(
                  /^(\S+) +(?=\n|$)/,
                  '$1'
                );
              },
            });
          case 'orderedList':
            return extension.extend({
              // Tiptap also reads letters as list markers, e.g. the initial in "A. Miller".
              markdownTokenizer: {
                name: 'orderedList',
                level: 'block',
                start: () => -1,
                tokenize: () => undefined,
              },
              parseMarkdown(token: MarkdownToken, { parseChildren }: MarkdownParseHelpers) {
                if (!token['ordered']) return [];
                const attrs = { start: Number(token['start']) || 1 };
                return { type: 'orderedList', attrs, content: parseChildren(token.items ?? []) };
              },
            });
          case 'link':
            return extension.extend({
              renderMarkdown(node, helpers, context) {
                const href = String(node.attrs?.['href'] ?? '');
                const link = /[\s()\\]/.test(href)
                  ? { ...node, attrs: { ...node.attrs, href: `<${href}>` } }
                  : node;
                return this.parent?.(link, helpers, context) ?? '';
              },
            });
          default:
            return extension;
        }
      });
    },
  }).configure(starterKitOptions(new Set(DEFAULT_EDITOR_TOOLS as readonly EditorFeature[])));

  /** Reads the rows of a table as paragraphs, like `flattenTables` does for HTML. */
  const tableRows = Node.create({
    name: 'tableRows',
    markdownTokenName: 'table',
    parseMarkdown: (token: TableToken, { createNode, createTextNode, parseInline }) =>
      [token.header ?? [], ...(token.rows ?? [])].map(cells =>
        createNode(
          'paragraph',
          undefined,
          cells.flatMap((cell, index) => [
            ...(index ? [createTextNode(' | ')] : []),
            ...parseInline(cell.tokens ?? []),
          ])
        )
      ),
  });

  /** Decodes named entities, of which Tiptap knows only a few. */
  const entity = Node.create({
    name: 'entity',
    markdownTokenizer: {
      name: 'entity',
      level: 'inline',
      start: source => source.search(/&[a-z][a-z\d]*;/i),
      tokenize: source => {
        const raw = /^&[a-z][a-z\d]*;/i.exec(source)?.[0];
        return raw ? { type: 'entity', raw, text: raw } : undefined;
      },
    },
    parseMarkdown: (token, { createTextNode }) =>
      createTextNode(
        new DOMParser().parseFromString(token.text ?? '', 'text/html').body.textContent
      ),
  });

  /** Keeps the checkbox of a task as text, as there is no tool for tasks. */
  const checkbox = Node.create({
    name: 'checkbox',
    parseMarkdown: (token, { createTextNode }) => createTextNode(token.raw ?? ''),
  });

  const schema = getSchema([kit]);
  const manager = new MarkdownManager({ extensions: [kit, tableRows, entity, checkbox] });
  // Bare addresses stay text: as links they would swallow the backslashes that escape typed characters.
  manager.instance.use({ tokenizer: { url: () => undefined } });

  return {
    toHtml: markdown =>
      getHTMLFromFragment(
        schema.nodeFromJSON(readEmptyBlocks(manager.parse(markdown))).content,
        schema
      ),
    fromState: state => manager.serialize(prepare(keepSpaces(state).toJSON() as JSONContent)),
  };
}

/** Escapes what Markdown would read as the start of a block, on every line of a paragraph. */
function escapeBlockStarts(markdown: string): string {
  const lines = markdown.split('\n');
  // Between the lines of a list item, the parser takes every leading `#` for a heading.
  const start =
    lines.length > 1
      ? /^(\s*)(?=[-+](\s|$)|#|[-=|:][-=|: ]*$)/
      : /^(\s*)(?=[-+](\s|$)|#{1,6}(\s|$)|[-=|:][-=|: ]*$)/;
  return lines
    .map(line =>
      line
        .replace(/^\u00a0|\u00a0(?= *$)/g, '&nbsp;')
        .replace(/^(\s*\d+)(?=[.)](\s|$))/, '$1\\')
        .replace(start, '$1\\')
    )
    .join('\n');
}

/** Writes line breaks as `<br>` where Markdown would misread them: at the edges, several in a row and before a tag. */
function keepOuterBreaks(markdown: string): string {
  return markdown.replace(/^(?: {2}\n)+|(?: {2}\n){2,}|(?: {2}\n)+(?=$|<)/g, breaks =>
    '<br>'.repeat(breaks.length / 3)
  );
}

/** Moves the checkbox of a task into its text, where a loose list has it already. */
function inlineCheckbox(token: MarkdownToken): MarkdownToken {
  const [checkbox, text, ...rest] = token.tokens ?? [];
  if (checkbox?.type !== 'checkbox') return token;
  const tokens = [checkbox, ...(text?.tokens ?? [])];
  return { ...token, tokens: [{ type: 'text', ...text, tokens }, ...rest] };
}

/** Empties the blocks that hold only the `&nbsp;` Tiptap writes to keep them. */
function readEmptyBlocks(node: JSONContent): JSONContent {
  const [first, second] = node.content ?? [];
  if (first?.text === '\u00a0' && !second) return { ...node, content: [] };
  return { ...node, content: node.content?.map(readEmptyBlocks) };
}

/** Changes what Markdown can't express: lettered lists, and marks that end in punctuation inside a word. */
function prepare(node: JSONContent): JSONContent {
  const content = node.content?.map(prepare);
  if (node.type === 'orderedList')
    return { ...node, attrs: { ...node.attrs, type: null }, content };
  if (!content?.some(child => child.type === 'text')) return { ...node, content };
  return {
    ...node,
    content: content.flatMap((child, index) => {
      const before = /^[\p{P}\p{S}]+/u.exec(child.text ?? '')?.[0] ?? '';
      const after = /[\p{P}\p{S}]+$/u.exec(child.text ?? '')?.[0] ?? '';
      const previous = content[index - 1];
      const next = content[index + 1];
      const start = marksBeside(child, previous, /[\p{L}\p{N}]$/u);
      const end = marksBeside(child, next, /^[\p{L}\p{N}]/u);
      const from = start && before ? before.length : 0;
      const to = child.text ? child.text.length - (end && after ? after.length : 0) : 0;
      if (!child.text || (!from && to === child.text.length)) return [child];
      return [
        { ...child, text: child.text.slice(0, from), marks: start ?? [] },
        { ...child, text: child.text.slice(from, to) },
        { ...child, text: child.text.slice(Math.max(from, to)), marks: end ?? [] },
      ].filter(part => part.text);
    }),
  };
}

/** The marks of `node` without the delimited ones that end at a `neighbour` they can't close against, or `null` if none does. */
function marksBeside(
  node: JSONContent,
  neighbour: JSONContent | undefined,
  word: RegExp
): JSONContent['marks'] | null {
  const marks = node.marks ?? [];
  const others = new Set(neighbour?.marks?.map(mark => mark.type));
  // The parser doesn't take the tildes of a strikethrough for punctuation.
  if (!word.test(neighbour?.text ?? '') && !others.has('strike')) return null;
  const shared = marks.filter(({ type }) => !DELIMITED_MARKS.has(type) || others.has(type));
  return shared.length < marks.length ? shared : null;
}
