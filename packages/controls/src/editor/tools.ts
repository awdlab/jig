import tablerBlockquote from '@iconify/icons-tabler/blockquote.js';
import tablerBold from '@iconify/icons-tabler/bold.js';
import tablerArrowBackUp from '@iconify/icons-tabler/arrow-back-up.js';
import tablerArrowForwardUp from '@iconify/icons-tabler/arrow-forward-up.js';
import tablerCode from '@iconify/icons-tabler/code.js';
import tablerH1 from '@iconify/icons-tabler/h-1.js';
import tablerH2 from '@iconify/icons-tabler/h-2.js';
import tablerH3 from '@iconify/icons-tabler/h-3.js';
import tablerItalic from '@iconify/icons-tabler/italic.js';
import tablerLink from '@iconify/icons-tabler/link.js';
import tablerList from '@iconify/icons-tabler/list.js';
import tablerListNumbers from '@iconify/icons-tabler/list-numbers.js';
import tablerSeparatorHorizontal from '@iconify/icons-tabler/separator-horizontal.js';
import tablerSourceCode from '@iconify/icons-tabler/source-code.js';
import tablerStrikethrough from '@iconify/icons-tabler/strikethrough.js';
import tablerUnderline from '@iconify/icons-tabler/underline.js';

import type { IconType } from '@awdlab/jig-custom-types';
import type { Editor } from '@tiptap/core';

/** A button of the editor toolbar; `'|'` draws a separator. */
export type EditorTool =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'code'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'orderedList'
  | 'blockquote'
  | 'codeBlock'
  | 'horizontalRule'
  | 'link'
  | 'undo'
  | 'redo'
  | '|';

/** The toolbar of an editor that doesn't set `tools`. */
export const DEFAULT_EDITOR_TOOLS: readonly EditorTool[] = [
  'undo',
  'redo',
  '|',
  'heading1',
  'heading2',
  'heading3',
  '|',
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  '|',
  'bulletList',
  'orderedList',
  'blockquote',
  'codeBlock',
  'horizontalRule',
  '|',
  'link',
];

export type EditorToolDefinition = {
  icon: IconType;
  /** Run when the button is pressed; the `link` tool is handled by the editor itself. */
  run: (editor: Editor) => void;
  active: (editor: Editor) => boolean;
  enabled: (editor: Editor) => boolean;
};

const mark = (name: string, toggle: (editor: Editor) => void, icon: IconType) => ({
  icon,
  run: toggle,
  active: (editor: Editor) => editor.isActive(name),
  enabled: (editor: Editor) => editor.isEditable,
});

const heading = (level: 1 | 2 | 3, icon: IconType): EditorToolDefinition => ({
  icon,
  run: editor => editor.chain().focus().toggleHeading({ level }).run(),
  active: editor => editor.isActive('heading', { level }),
  enabled: editor => editor.isEditable,
});

export const EDITOR_TOOLS: Record<Exclude<EditorTool, '|'>, EditorToolDefinition> = {
  bold: mark('bold', editor => editor.chain().focus().toggleBold().run(), tablerBold),
  italic: mark('italic', editor => editor.chain().focus().toggleItalic().run(), tablerItalic),
  underline: mark(
    'underline',
    editor => editor.chain().focus().toggleUnderline().run(),
    tablerUnderline
  ),
  strike: mark(
    'strike',
    editor => editor.chain().focus().toggleStrike().run(),
    tablerStrikethrough
  ),
  code: mark('code', editor => editor.chain().focus().toggleCode().run(), tablerCode),
  heading1: heading(1, tablerH1),
  heading2: heading(2, tablerH2),
  heading3: heading(3, tablerH3),
  bulletList: mark(
    'bulletList',
    editor => editor.chain().focus().toggleBulletList().run(),
    tablerList
  ),
  orderedList: mark(
    'orderedList',
    editor => editor.chain().focus().toggleOrderedList().run(),
    tablerListNumbers
  ),
  blockquote: mark(
    'blockquote',
    editor => editor.chain().focus().toggleBlockquote().run(),
    tablerBlockquote
  ),
  codeBlock: mark(
    'codeBlock',
    editor => editor.chain().focus().toggleCodeBlock().run(),
    tablerSourceCode
  ),
  horizontalRule: {
    icon: tablerSeparatorHorizontal,
    run: editor => editor.chain().focus().setHorizontalRule().run(),
    active: () => false,
    enabled: editor => editor.isEditable,
  },
  link: mark('link', () => undefined, tablerLink),
  undo: {
    icon: tablerArrowBackUp,
    run: editor => editor.chain().focus().undo().run(),
    active: () => false,
    enabled: editor => editor.isEditable && editor.can().undo(),
  },
  redo: {
    icon: tablerArrowForwardUp,
    run: editor => editor.chain().focus().redo().run(),
    active: () => false,
    enabled: editor => editor.isEditable && editor.can().redo(),
  },
};
