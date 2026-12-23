import * as core from '@tiptap/core';
import * as markdown from '@tiptap/markdown';
import * as starterKit from '@tiptap/starter-kit';
import { afterAll, describe, expect, it } from 'vitest';

import { createMarkdownFormat } from './markdown';
import { DEFAULT_EDITOR_TOOLS, starterKitOptions } from './tools';

import type { EditorFeature } from './tools';

const format = createMarkdownFormat({ core, starterKit, markdown });
const create = (features: readonly EditorFeature[]) =>
  new core.Editor({
    extensions: [starterKit.StarterKit.configure(starterKitOptions(new Set(features)))],
  });
const full = create(DEFAULT_EDITOR_TOOLS as readonly EditorFeature[]);
const small = create(['bold']);
afterAll(() => [full, small].forEach(editor => editor.destroy()));

const load = (editor: core.Editor, html: string) => {
  editor.commands.setContent(html);
  return editor.getHTML();
};

describe('typed text that looks like Markdown comes back as typed', () => {
  it.each([
    '- 5 °C',
    '+ 49 951',
    '# 5',
    '3. Stock',
    '3) Stock',
    '2026. A good year',
    'A. Miller',
    'iv) four',
    '-',
    '+',
    '#',
    '1.',
    '---',
    '- - -',
    '===',
    '***',
    '*62*',
    '_a_',
    'a_b_c',
    '~~x~~',
    '`x`',
    '[a](b)',
    '[ ] task',
    'C:\\new',
    '-5',
    '#tag',
    '10.5 kg',
    'two \u00a0spaces',
  ])('%s', text => {
    for (const html of [
      `<p>${text}</p>`,
      `<p>before<br>${text}<br>after</p>`,
      `<ul><li><p>${text}</p></li></ul>`,
      `<ol><li><p>${text}</p></li></ol>`,
      `<blockquote><p>${text}</p></blockquote>`,
    ]) {
      const before = load(full, html);
      expect(load(full, format.toHtml(format.fromState(full.state)))).toBe(before);
    }
  });

  it('is escaped only where needed', () => {
    load(full, '<p>-5 °C, #tag, 10.5 kg + 3 = 13.5. Fine</p>');
    expect(format.fromState(full.state)).toBe('-5 °C, #tag, 10.5 kg + 3 = 13.5. Fine');
  });
});

it.each([
  ['<p>a <strong>b</strong> <em>c</em> <s>d</s> <code>e</code></p>', 'a **b** *c* ~~d~~ `e`'],
  ['<h1>a</h1><p>b</p><hr><p>c</p>', '# a\n\nb\n\n---\n\nc'],
  ['<ul><li><p>a</p><ol><li><p>b</p></li></ol></li><li><p>c</p></li></ul>', '- a\n  1. b\n- c'],
  ['<blockquote><p>a</p></blockquote>', '> a'],
  ['<pre><code class="language-ts">a\n  b</code></pre>', '```ts\na\n  b\n```'],
])('writes and reads %s', (html, value) => {
  const before = load(full, html);
  expect(format.fromState(full.state)).toBe(value);
  expect(load(full, format.toHtml(value))).toBe(before);
});

it('keeps the text of formatting without a tool', () => {
  const value = '# Title\n\nuse `npm i` **now**\n\n- a\n\n```\ncode\n```';
  expect(load(small, format.toHtml(value))).toBe(
    '<p>Title</p><p>use npm i <strong>now</strong></p><p>a</p><p>code</p>'
  );
});
