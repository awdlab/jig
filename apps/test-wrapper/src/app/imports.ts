import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { JigAccordion, JigAccordionPanel } from '@awdlab/jig/accordion';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigAvatar, JigAvatarGroup } from '@awdlab/jig/avatar';
import { JigBadge } from '@awdlab/jig/badge';
import { JigBoard } from '@awdlab/jig/board';
import { JigBreadcrumb } from '@awdlab/jig/breadcrumb';
import { JigActionButton, JigButton } from '@awdlab/jig/button';
import { JigButtonGroup } from '@awdlab/jig/button-group';
import { JigCalendar } from '@awdlab/jig/calendar';
import { JigChart } from '@awdlab/jig/chart';
import { JigCheckbox } from '@awdlab/jig/checkbox';
import { JigChip } from '@awdlab/jig/chip';
import { JigColorPicker } from '@awdlab/jig/color-picker';
import { JigCommand } from '@awdlab/jig/command';
import { JigDefer } from '@awdlab/jig/defer';
import { JigDialog } from '@awdlab/jig/dialog';
import {
  JigAutofocus,
  JigDrag,
  JigFor,
  JigMovable,
  JigResizable,
  JigScrollAmount,
} from '@awdlab/jig/directives';
import { JigDrawer } from '@awdlab/jig/drawer';
import { JigDropdownList } from '@awdlab/jig/dropdown-list';
import { JigEditInplace } from '@awdlab/jig/edit-inplace';
import { JigEditor, JigEditorToolbar } from '@awdlab/jig/editor';
import { JigErrors } from '@awdlab/jig/errors';
import { JigFilterBar } from '@awdlab/jig/filter-bar';
import { JigFilterBuilder } from '@awdlab/jig/filter-builder';
import { JigFilterField } from '@awdlab/jig/filter-field';
import { JigHint } from '@awdlab/jig/hint';
import { JigIcon } from '@awdlab/jig/icon';
import { JigInplace } from '@awdlab/jig/inplace';
import { JigInput } from '@awdlab/jig/input';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigItemView } from '@awdlab/jig/item-view';
import { JigKbd, JigKeyboardShortcut } from '@awdlab/jig/kbd';
import { JigListBox } from '@awdlab/jig/list-box';
import { JigMaskInput } from '@awdlab/jig/mask-input';
import { JigContextMenu, JigMenu } from '@awdlab/jig/menu';
import { JigMessage } from '@awdlab/jig/message';
import { JigMeter } from '@awdlab/jig/meter';
import { JigNumberInput } from '@awdlab/jig/number-input';
import { JigOtp } from '@awdlab/jig/otp';
import { JigPaginator } from '@awdlab/jig/paginator';
import {
  JigPlanner,
  JigPlannerDecoration,
  JigPlannerHeader,
  JigPlannerItemType,
} from '@awdlab/jig/planner';
import { JigPopover } from '@awdlab/jig/popover';
import { JigProgress } from '@awdlab/jig/progress';
import { JigRadio, JigRadioGroup } from '@awdlab/jig/radio';
import { JigRating } from '@awdlab/jig/rating';
import { JigRecurrenceInput } from '@awdlab/jig/recurrence-input';
import { JigRovingGroup, JigRovingItem } from '@awdlab/jig/roving-group';
import { JigScrollShadow } from '@awdlab/jig/scroll-shadow';
import { JigScroller, JigScrollerItem } from '@awdlab/jig/scroller';
import { JigSelect } from '@awdlab/jig/select';
import { JigSelectButton } from '@awdlab/jig/select-button';
import { JigSkeleton } from '@awdlab/jig/skeleton';
import { JigSlider } from '@awdlab/jig/slider';
import { JigSnackbar } from '@awdlab/jig/snackbar';
import { JigSpinButtons } from '@awdlab/jig/spin-buttons';
import { JigSpinner } from '@awdlab/jig/spinner';
import { JigSplitter, JigSplitterPanel } from '@awdlab/jig/splitter';
import { JigState } from '@awdlab/jig/state';
import { JigStep, JigStepper } from '@awdlab/jig/stepper';
import { JigSwipeView } from '@awdlab/jig/swipe-view';
import { JigSwitch } from '@awdlab/jig/switch';
import {
  JigTable,
  JigTableFilterableColumn,
  JigTableModule,
  JigTableSelectionColumn,
  JigTableSortableColumn,
  JigTableStickyColumn,
} from '@awdlab/jig/table';
import { JigTab, JigTabs } from '@awdlab/jig/tabs';
import { JigTag } from '@awdlab/jig/tag';
import { JigTagInput } from '@awdlab/jig/tag-input';
import { JigTimeInput } from '@awdlab/jig/time-input';
import { JigToast } from '@awdlab/jig/toast';
import { JigToggleButton } from '@awdlab/jig/toggle-button';
import { JigToolbar, JigToolbarRegion } from '@awdlab/jig/toolbar';
import { JigTooltip } from '@awdlab/jig/tooltip';
import { JigTree } from '@awdlab/jig/tree';
import { JigUpload } from '@awdlab/jig/upload';
import { TestAsyncValidator } from './helper-components/async-validator';
import { DummyComponent } from './helper-components/dummy';
import {
  FormManual,
  FormReactive,
  FormSignal,
  FormTemplateDriven,
} from './helper-components/form-paradigms';
import { SnackbarTrigger } from './helper-components/snackbar-trigger';
import { TagForm } from './helper-components/tag-form';
import { ToastTrigger } from './helper-components/toast-trigger';

// Static imports keep the wrapper in one bundle, so a page load needs few requests.
export const IMPORTS = {
  accordion: JigAccordion,
  accordionPanel: JigAccordionPanel,
  actionButton: JigActionButton,
  autofocus: JigAutofocus,
  avatar: JigAvatar,
  avatarGroup: JigAvatarGroup,
  badge: JigBadge,
  board: JigBoard,
  breadcrumb: JigBreadcrumb,
  button: JigButton,
  buttonGroup: JigButtonGroup,
  calendar: JigCalendar,
  chart: JigChart,
  checkbox: JigCheckbox,
  chip: JigChip,
  colorPicker: JigColorPicker,
  command: JigCommand,
  contextMenu: JigContextMenu,
  defer: JigDefer,
  dialog: JigDialog,
  drag: JigDrag,
  drawer: JigDrawer,
  editor: [JigEditor, JigEditorToolbar],
  dropdownList: JigDropdownList,
  dummyComponent: DummyComponent,
  editInplace: JigEditInplace,
  errors: JigErrors,
  filterBar: JigFilterBar,
  filterBuilder: JigFilterBuilder,
  filterField: JigFilterField,
  for: JigFor,
  formManual: FormManual,
  formReactive: FormReactive,
  formSignal: FormSignal,
  formTemplateDriven: FormTemplateDriven,
  forms: FormsModule,
  hint: JigHint,
  icon: JigIcon,
  inplace: JigInplace,
  input: JigInput,
  inputField: JigInputField,
  itemView: JigItemView,
  kbd: JigKbd,
  keyboardShortcut: JigKeyboardShortcut,
  listBox: JigListBox,
  maskInput: JigMaskInput,
  menu: JigMenu,
  message: JigMessage,
  meter: JigMeter,
  movable: JigMovable,
  numberInput: JigNumberInput,
  otp: JigOtp,
  paginator: JigPaginator,
  planner: JigPlanner,
  plannerDecoration: JigPlannerDecoration,
  plannerItemType: JigPlannerItemType,
  plannerHeader: JigPlannerHeader,
  popover: JigPopover,
  progress: JigProgress,
  radio: JigRadio,
  radioGroup: JigRadioGroup,
  rating: JigRating,
  reactiveForms: ReactiveFormsModule,
  recurrenceInput: JigRecurrenceInput,
  resizable: JigResizable,
  rovingGroup: [JigRovingGroup, JigRovingItem],
  scrollAmount: JigScrollAmount,
  scrollShadow: JigScrollShadow,
  scroller: [JigScroller, JigScrollerItem],
  select: JigSelect,
  selectButton: JigSelectButton,
  skeleton: JigSkeleton,
  slider: JigSlider,
  snackbar: JigSnackbar,
  snackbarTrigger: SnackbarTrigger,
  spinButtons: JigSpinButtons,
  spinner: JigSpinner,
  splitter: JigSplitter,
  splitterPanel: JigSplitterPanel,
  state: JigState,
  step: JigStep,
  stepper: JigStepper,
  swipeView: JigSwipeView,
  switch: JigSwitch,
  tab: JigTab,
  table: JigTable,
  tableFilterableColumn: JigTableFilterableColumn,
  tableModule: JigTableModule,
  tableSelectionColumn: JigTableSelectionColumn,
  tableSortableColumn: JigTableSortableColumn,
  tableStickyColumn: JigTableStickyColumn,
  tabs: JigTabs,
  tag: JigTag,
  tagForm: TagForm,
  tagInput: JigTagInput,
  template: JigTemplate,
  testAsyncValidator: TestAsyncValidator,
  timeInput: JigTimeInput,
  toast: JigToast,
  toastTrigger: ToastTrigger,
  toggleButton: JigToggleButton,
  toolbar: JigToolbar,
  toolbarRegion: JigToolbarRegion,
  tooltip: JigTooltip,
  tree: JigTree,
  upload: JigUpload,
};
