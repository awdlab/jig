import * as core from '@tiptap/core';
import * as markdown from '@tiptap/markdown';
import * as starterKit from '@tiptap/starter-kit';
import { afterAll, describe, expect, it } from 'vitest';

import { createMarkdownFormat } from './markdown';
import { DEFAULT_EDITOR_TOOLS, starterKitOptions } from './tools';

import type { EditorFeature } from './tools';

const format = createMarkdownFormat({ core, starterKit, markdown });
const editor = new core.Editor({
  extensions: [
    starterKit.StarterKit.configure(
      starterKitOptions(new Set(DEFAULT_EDITOR_TOOLS as readonly EditorFeature[]))
    ),
  ],
});
afterAll(() => editor.destroy());

const load = (content: core.Content) => {
  editor.commands.setContent(content);
  return editor.getHTML();
};
const write = (content: core.Content) => {
  load(content);
  return format.fromState(editor.state);
};
const read = (value: string) => load(format.toHtml(value));

const paragraph = (text: string): core.JSONContent => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});
const doc = (...content: core.JSONContent[]): core.JSONContent => ({ type: 'doc', content });

describe('text that looks like Markdown', () => {
  const TEXTS = [
    '+ 49 951',
    '# 5',
    '- 5 °C',
    '3. Stock',
    '3) Stock',
    '1.',
    '-',
    '+',
    '#',
    '-5',
    '10.5 kg',
    'A. Miller',
    'iv) four',
    '> quote',
    '---',
    '- - -',
    '***',
    '===',
    '~~~',
    '```',
    '| a |',
    '*62*',
    '_a_',
    'snake_case_name',
    '~~x~~',
    '`x`',
    '[a](b)',
    '![a](b)',
    '[x]: http://a.b',
    '[ ] task',
    '<b>x</b>',
    '<!-- x -->',
    '&amp; &copy; &nbsp;',
    '&#35;',
    'C:\\new',
    '\\*',

    'https://a.b/foo_bar',
    'www.a_b.de',
    'x_y@a.de',
    '<https://a.b>',
    'C #',
    '#tag',
    'two  spaces',
  ];
  const BLOCKS: Record<string, (text: string) => core.JSONContent> = {
    paragraph: text => doc(paragraph(text)),
    heading: text => doc({ ...paragraph(text), type: 'heading', attrs: { level: 2 } }),
    quote: text => doc({ type: 'blockquote', content: [paragraph(text)] }),
    'bullet list': text =>
      doc({ type: 'bulletList', content: [{ type: 'listItem', content: [paragraph(text)] }] }),
    'numbered list': text =>
      doc({ type: 'orderedList', content: [{ type: 'listItem', content: [paragraph(text)] }] }),
    'line after a break': text =>
      doc({
        type: 'paragraph',
        content: [{ type: 'text', text }, { type: 'hardBreak' }, { type: 'text', text }],
      }),
    'code block': text => doc({ ...paragraph(text), type: 'codeBlock' }),
  };

  for (const [name, block] of Object.entries(BLOCKS)) {
    it.each(TEXTS)(`comes back as typed in a ${name}: %s`, text => {
      const value = write(block(text));
      const before = editor.getText().replaceAll('\u00a0', ' ');
      const structure = editor.getHTML().match(/<(p|h\d|li|ul|ol|pre|blockquote|br)\b/g);
      const after = read(value);
      expect(editor.getText().replaceAll('\u00a0', ' ')).toBe(before);
      expect(after.match(/<(p|h\d|li|ul|ol|pre|blockquote|br)\b/g)).toEqual(structure);
      expect(format.fromState(editor.state)).toBe(value);
    });
  }

  it('is escaped only where needed', () => {
    expect(write('<p>-5 °C, #tag, 10.5 kg + 3 = 13.5</p>')).toBe('-5 °C, #tag, 10.5 kg + 3 = 13.5');
    expect(write('<p>- 5 °C</p>')).toBe('\\- 5 °C');
  });
});

describe('formatting', () => {
  it.each([
    ['<p>a <strong>b</strong> <em>c</em> <s>d</s> <code>e</code></p>', 'a **b** *c* ~~d~~ `e`'],
    ['<p><strong>Note:</strong> x</p>', '**Note:** x'],
    ['<p><u>a</u></p>', '<u>a</u>'],
    ['<h1>a</h1><p>b</p><hr><p>c</p>', '# a\n\nb\n\n---\n\nc'],
    ['<h1>a<br>b</h1>', '# a<br>b'],
    ['<p>a<br>b</p>', 'a  \nb'],
    ['<p>a<br><br>b<br></p>', 'a<br><br>b<br>'],
    ['<p>a</p><p></p><p>b</p>', 'a\n\n\n\nb'],
    ['<ul><li><p>a</p><ol><li><p>b</p></li></ol></li><li><p>c</p></li></ul>', '- a\n  1. b\n- c'],
    ['<ul><li><p></p></li><li><p>x</p></li></ul>', '-\n- x'],
    ['<ol><li><p>a</p></li><li><p>b</p></li></ol>', '1. a\n2. b'],
    ['<ol start="5"><li><p>a</p></li></ol>', '5. a'],
    ['<blockquote><p>a</p><p>b</p></blockquote>', '> a\n>\n> b'],
    ['<pre><code class="language-ts">a\n  b</code></pre>', '```ts\na\n  b\n```'],
    ['<pre><code>```</code></pre>', '````\n```\n````'],
  ])('%s', (html, value) => {
    const before = load(html);
    expect(format.fromState(editor.state)).toBe(value);
    expect(read(value)).toBe(before);
  });

  it('keeps link addresses with spaces and brackets', () => {
    const value = write('<p><a href="https://a.b/c d_(e)">x</a></p>');
    expect(value).toBe('[x](<https://a.b/c d_(e)>)');
    expect(read(value)).toContain('href="https://a.b/c d_(e)"');
  });

  it('moves punctuation out of marks that end inside a word', () => {
    expect(write('<p>a<strong>b,</strong>c</p>')).toBe('a**b**,c');
    expect(write('<p><strong>a.</strong><s>b</s></p>')).toBe('**a**.~~b~~');
  });

  it('writes an empty document as an empty string', () => {
    expect(write('<p></p>')).toBe('');
  });
});

describe('reading', () => {
  it.each([
    ['| a | b |\n|---|---|\n| **1** | 2 |', '<p>a | b</p><p><strong>1</strong> | 2</p>'],
    ['- [x] a\n- [ ] b', '<ul><li><p>[x] a</p></li><li><p>[ ] b</p></li></ul>'],
    ['- [x] a\n\n- [ ] b', '<ul><li><p>[x] a</p></li><li><p>[ ] b</p></li></ul>'],
    ['A. Miller\n\nB. Smith', '<p>A. Miller</p><p>B. Smith</p>'],
    ['soft\nbreak', '<p>soft break</p>'],
    ['&copy; &lt; &amp;copy; `&copy;`', '<p>© &lt; &amp;copy; <code>&amp;copy;</code></p>'],
    ['a<br>b <b>c</b>', '<p>a<br>b <strong>c</strong></p>'],
    ['[a](javascript:alert(1))', '<p>a</p>'],
    ['Title\n===', '<h1>Title</h1>'],
  ])('%j', (value, html) => {
    expect(read(value)).toBe(html);
  });
});
