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
import type { StarterKitOptions } from '@tiptap/starter-kit';

/** What the value of the editor is written in. */
export type EditorFormat = 'html' | 'markdown';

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

/** A formatting the document supports, with its shortcuts and markdown input rules. */
export type EditorFeature = Exclude<EditorTool, '|' | 'undo' | 'redo'>;

/** A toolbar button's live state, for templates that render their own toolbar. */
export interface EditorToolState {
  tool: Exclude<EditorTool, '|'>;
  /** The translated button label. */
  name: string;
  icon: IconType;
  /** Whether the selection already has this formatting. */
  active: boolean;
  enabled: boolean;
  /** Applies the tool; `link` opens the link popover at the clicked button when given the click event, else at the selection. */
  run: (event?: Event) => void;
}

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
  /** Whether the selection has this formatting; left out for action tools, which aren't toggles. */
  active?: (editor: Editor) => boolean;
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
    enabled: editor => editor.isEditable,
  },
  link: mark('link', () => undefined, tablerLink),
  undo: {
    icon: tablerArrowBackUp,
    run: editor => editor.chain().focus().undo().run(),
    enabled: editor => editor.isEditable && editor.can().undo(),
  },
  redo: {
    icon: tablerArrowForwardUp,
    run: editor => editor.chain().focus().redo().run(),
    enabled: editor => editor.isEditable && editor.can().redo(),
  },
};

/** StarterKit options that enable exactly `features`; paragraphs, line breaks and history are always on. */
export function starterKitOptions(
  features: ReadonlySet<EditorFeature>
): Partial<StarterKitOptions> {
  const toggle = (feature: EditorFeature) => (features.has(feature) ? undefined : false);
  const levels = ([1, 2, 3] as const).filter(level => features.has(`heading${level}`));
  const lists = features.has('bulletList') || features.has('orderedList') ? undefined : false;
  return {
    bold: toggle('bold'),
    italic: toggle('italic'),
    underline: toggle('underline'),
    strike: toggle('strike'),
    code: toggle('code'),
    heading: levels.length ? { levels } : false,
    bulletList: toggle('bulletList'),
    orderedList: toggle('orderedList'),
    listItem: lists,
    listKeymap: lists,
    blockquote: toggle('blockquote'),
    codeBlock: toggle('codeBlock'),
    horizontalRule: toggle('horizontalRule'),
    link: features.has('link') ? { openOnClick: false } : false,
    trailingNode: false,
  };
}
