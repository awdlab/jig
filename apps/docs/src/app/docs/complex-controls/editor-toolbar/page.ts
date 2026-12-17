import { Demo_Editor_Instance } from '../../../demos/editor/instance';
import { Demo_Editor_Tools } from '../../../demos/editor/tools';

import type { JigDocsPage } from '../../../utils/page/types';

export const EditorToolbarPage: JigDocsPage = {
  kind: 'single',
  title: `Editor Toolbar`,
  mdFile: 'complex-controls/editor-toolbar/index.md',
  components: [Demo_Editor_Tools, Demo_Editor_Instance],
};
