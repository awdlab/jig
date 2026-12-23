import { AccordionPage } from './accordion/page';
import { AutofocusPage } from './autofocus/page';
import { AvatarPage } from './avatar/page';
import { BadgePage } from './badge/page';
import { BoardPage } from './board/page';
import { BreadcrumbPage } from './breadcrumb/page';
import { ButtonPage } from './button/page';
import { ButtonGroupPage } from './button-group/page';
import { CalendarPage } from './calendar/page';
import { ChartPage } from './chart/page';
import { CheckboxPage } from './checkbox/page';
import { ChipPage } from './chip/page';
import { ColorPickerPage } from './color-picker/page';
import { CommandPage } from './command/page';
import { DeferPage } from './defer/page';
import { DialogPage } from './dialog/page';
import { DragPage } from './drag/page';
import { DrawerPage } from './drawer/page';
import { DropdownListPage } from './dropdown-list/page';
import { EditInplacePage } from './edit-inplace/page';
import { EditorPage } from './editor/page';
import { ErrorsPage } from './errors/page';
import { FilterBarPage } from './filter-bar/page';
import { FilterBuilderPage } from './filter-builder/page';
import { FilterFieldPage } from './filter-field/page';
import { HintPage } from './hint/page';
import { IconPage } from './icon/page';
import { InplacePage } from './inplace/page';
import { InputPage } from './input/page';
import { InputFieldPage } from './input-field/page';
import { ItemViewPage } from './item-view/page';
import { KbdPage } from './kbd/page';
import { LabelPage } from './label/page';
import { ListBoxPage } from './list-box/page';
import { MaskInputPage } from './mask-input/page';
import { MenuPage } from './menu/page';
import { MessagePage } from './message/page';
import { MeterPage } from './meter/page';
import { MovablePage } from './movable/page';
import { NumberInputPage } from './number-input/page';
import { OtpPage } from './otp/page';
import { PaginatorPage } from './paginator/page';
import { PlannerPage } from './planner/page';
import { PopoverPage } from './popover/page';
import { ProgressPage } from './progress/page';
import { RadioPage } from './radio/page';
import { RatingPage } from './rating/page';
import { RecurrenceInputPage } from './recurrence-input/page';
import { ResizablePage } from './resizable/page';
import { RovingGroupPage } from './roving-group/page';
import { ScrollAmountPage } from './scroll-amount/page';
import { ScrollShadowPage } from './scroll-shadow/page';
import { ScrollerPage } from './scroller/page';
import { SelectPage } from './select/page';
import { SelectButtonPage } from './select-button/page';
import { SkeletonPage } from './skeleton/page';
import { SliderPage } from './slider/page';
import { SnackbarPage } from './snackbar/page';
import { SpinnerPage } from './spinner/page';
import { SplitterPage } from './splitter/page';
import { StatePage } from './state/page';
import { StepperPage } from './stepper/page';
import { SwipeViewPage } from './swipe-view/page';
import { SwitchPage } from './switch/page';
import { TablePage } from './table/page';
import { TabsPage } from './tabs/page';
import { TagPage } from './tag/page';
import { TagInputPage } from './tag-input/page';
import { TimeInputPage } from './time-input/page';
import { ToastPage } from './toast/page';
import { ToggleButtonPage } from './toggle-button/page';
import { ToolbarPage } from './toolbar/page';
import { TooltipPage } from './tooltip/page';
import { TreePage } from './tree/page';
import { UploadPage } from './upload/page';

import type { JigDocsGroup } from '../../utils/page/types';

/**
 * The Components tab, sliced into visual sidebar groups. Group titles are
 * headers only — every page still routes at `/components/{page}`.
 */
export const COMPONENT_GROUPS: JigDocsGroup[] = [
  {
    title: 'Inputs',
    pages: [
      CalendarPage,
      CheckboxPage,
      ColorPickerPage,
      EditInplacePage,
      EditorPage,
      FilterFieldPage,
      FilterBuilderPage,
      FilterBarPage,
      InputPage,
      InputFieldPage,
      ListBoxPage,
      MaskInputPage,
      NumberInputPage,
      OtpPage,
      RadioPage,
      RatingPage,
      RecurrenceInputPage,
      SelectPage,
      SliderPage,
      SwitchPage,
      TagInputPage,
      TimeInputPage,
      UploadPage,
    ],
  },
  {
    title: 'Actions',
    pages: [ButtonPage, ButtonGroupPage, CommandPage, SelectButtonPage, ToggleButtonPage],
  },
  {
    title: 'Data Display',
    pages: [
      AvatarPage,
      BadgePage,
      BoardPage,
      ChartPage,
      ChipPage,
      IconPage,
      InplacePage,
      ItemViewPage,
      KbdPage,
      MeterPage,
      PaginatorPage,
      PlannerPage,
      ProgressPage,
      SkeletonPage,
      SpinnerPage,
      TablePage,
      TagPage,
      TreePage,
    ],
  },
  {
    title: 'Containers & Overlays',
    pages: [
      AccordionPage,
      DeferPage,
      DialogPage,
      DrawerPage,
      DropdownListPage,
      MenuPage,
      PopoverPage,
      ScrollerPage,
      SplitterPage,
      StepperPage,
      SwipeViewPage,
      TabsPage,
      ToolbarPage,
      TooltipPage,
    ],
  },
  {
    title: 'Feedback & Navigation',
    pages: [BreadcrumbPage, ErrorsPage, HintPage, MessagePage, SnackbarPage, StatePage, ToastPage],
  },
  {
    title: 'Directives',
    pages: [
      AutofocusPage,
      DragPage,
      LabelPage,
      MovablePage,
      ResizablePage,
      RovingGroupPage,
      ScrollAmountPage,
      ScrollShadowPage,
    ],
  },
];

export const ALL_COMPONENT_PAGES = COMPONENT_GROUPS.flatMap(g => g.pages);
