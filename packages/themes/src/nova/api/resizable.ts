import { createThemePart } from '@awdlab/jig-themes/api';
import { resizableStyles as baseResizableStyles } from '@awdlab/jig-themes/base/api';
import { resizableDirectiveTemplate } from '@awdlab/jig-themes/templates/api';

export const resizableStyles = createThemePart({
  controlTemplate: resizableDirectiveTemplate,
  base: baseResizableStyles,
});
