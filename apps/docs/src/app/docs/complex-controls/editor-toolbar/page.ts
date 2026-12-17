import { Demo_Editor_CustomToolbar } from '../../../demos/editor/custom-toolbar';
import { Demo_Editor_DetachedToolbar } from '../../../demos/editor/detached-toolbar';
import { Demo_Editor_Features } from '../../../demos/editor/features';
import { Demo_Editor_Instance } from '../../../demos/editor/instance';
import { Demo_Editor_Overflow } from '../../../demos/editor/overflow';
import { Demo_Editor_Tools } from '../../../demos/editor/tools';

import type { JigDocsPage } from '../../../utils/page/types';

export const EditorToolbarPage: JigDocsPage = {
  kind: 'single',
  title: `Editor Toolbar`,
  mdFile: 'complex-controls/editor-toolbar/index.md',
  components: [
    Demo_Editor_Tools,
    Demo_Editor_Features,
    Demo_Editor_Overflow,
    Demo_Editor_CustomToolbar,
    Demo_Editor_DetachedToolbar,
    Demo_Editor_Instance,
  ],
};
