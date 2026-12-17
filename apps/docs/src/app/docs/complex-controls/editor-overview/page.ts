import { Demo_Editor_Base } from '../../../demos/editor/base';

import type { JigDocsPage } from '../../../utils/page/types';

export const EditorOverviewPage: JigDocsPage = {
  kind: 'single',
  title: `Editor Overview`,
  mdFile: 'complex-controls/editor-overview/index.md',
  components: [Demo_Editor_Base],
};
