import { JigDocsEditorPlayground } from './playground';
import { Demo_Editor_Base } from '../../../demos/editor/base';
import { Demo_Editor_CustomToolbar } from '../../../demos/editor/custom-toolbar';
import { Demo_Editor_DetachedToolbar } from '../../../demos/editor/detached-toolbar';
import { Demo_Editor_Features } from '../../../demos/editor/features';
import { Demo_Editor_Footer } from '../../../demos/editor/footer';
import { Demo_Editor_FooterLimit } from '../../../demos/editor/footer-limit';
import { Demo_Editor_Forms } from '../../../demos/editor/forms';
import { Demo_Editor_Instance } from '../../../demos/editor/instance';
import { Demo_Editor_Overflow } from '../../../demos/editor/overflow';
import { Demo_Editor_States } from '../../../demos/editor/states';
import { Demo_Editor_Tools } from '../../../demos/editor/tools';

import { i18nKeys } from '../../../utils/i18n-doc/i18n-doc-config';

import type { JigDocsPage } from '../../../utils/page/types';

export const EditorPage: JigDocsPage = {
  title: `Editor`,
  beta: true,
  addon: { peer: 'Tiptap' },
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'components/editor/index.md',
      components: [
        Demo_Editor_Base,
        Demo_Editor_Footer,
        Demo_Editor_FooterLimit,
        Demo_Editor_Forms,
        Demo_Editor_States,
        Demo_Editor_Instance,
      ],
    },
    { kind: 'single', title: 'Setup', mdFile: 'components/editor/setup.md' },
    {
      kind: 'single',
      title: 'Toolbar',
      mdFile: 'components/editor/toolbar.md',
      components: [
        Demo_Editor_Tools,
        Demo_Editor_Features,
        Demo_Editor_Overflow,
        Demo_Editor_CustomToolbar,
        Demo_Editor_DetachedToolbar,
      ],
    },
    { kind: 'single', title: 'Theming', mdFile: 'components/editor/theming.md' },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsEditorPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/editor/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/editor/a11y.md' },
    i18nKeys('editor', {
      toolbar: 'Accessible name of the toolbar.',
      bold: 'Name of the bold button.',
      italic: 'Name of the italic button.',
      underline: 'Name of the underline button.',
      strike: 'Name of the strikethrough button.',
      code: 'Name of the inline code button.',
      heading1: 'Name of the first level heading button.',
      heading2: 'Name of the second level heading button.',
      heading3: 'Name of the third level heading button.',
      bulletList: 'Name of the bulleted list button.',
      orderedList: 'Name of the numbered list button.',
      blockquote: 'Name of the quote button.',
      codeBlock: 'Name of the code block button.',
      horizontalRule: 'Name of the divider button.',
      link: 'Name of the link button.',
      undo: 'Name of the undo button.',
      redo: 'Name of the redo button.',
      linkAddress: 'Accessible name of the link address field.',
      linkApply: 'Label of the button that applies the link.',
      linkRemove: 'Label of the button that removes the link.',
    }),
  ],
};
