import { createThemePart } from '@awdlab/jig-themes/api';
import { dropdownListStyles as baseDropdownListStyles } from '@awdlab/jig-themes/base/dropdown-list';
import { dropdownListControlTemplate } from '@awdlab/jig-themes/templates/dropdown-list';

// Spacing for the projected header belongs to the content that fills it — the
// select's filter field brings its own margin — so material adds nothing here.
export const dropdownListStyles = createThemePart({
  controlTemplate: dropdownListControlTemplate,
  base: baseDropdownListStyles,
  dependencies: [],
});
