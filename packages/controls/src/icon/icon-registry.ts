import { InjectionToken } from '@angular/core';

import type { IconifyIcon } from '@iconify/types';
import type { JigFeature } from '@awdlab/jig/api/ng';
import type { IconType, JigIconEntry } from '@awdlab/jig-custom-types';

export type { JigIconEntry } from '@awdlab/jig-custom-types';

export const JIG_ICON_KEYS = [
  'accordion-collapse',
  'accordion-expand',
  'breadcrumb-separator',
  'breadcrumb-overflow',
  'board-column-move',
  'calendar-trigger',
  'calendar-previous-month',
  'calendar-next-month',
  'checkbox-checked',
  'checkbox-indeterminate',
  'chip-remove',
  'dialog-close',
  'drawer-close',
  'dropdown-toggle',
  'edit-confirm',
  'filter-active',
  'filter-inactive',
  'filter-remove',
  'hint-info',
  'hint-success',
  'hint-warning',
  'hint-error',
  'input-clear',
  'menu-checked',
  'menu-submenu',
  'paginator-previous',
  'paginator-next',
  'rating-full',
  'rating-empty',
  'recurrence-trigger',
  'search',
  'sort-neutral',
  'sort-ascending',
  'sort-descending',
  'spin-decrement',
  'spin-increment',
  'stepper-completed',
  'table-group-toggle',
  'tabs-scroll-start',
  'tabs-scroll-end',
  'toast-close',
  'toolbar-overflow',
  'snackbar-close',
  'upload-trigger',
  'upload-done',
  'upload-failed',
  'upload-retry',
  'upload-cancel',
  'upload-remove',
] as const;

export type JigIconKey = (typeof JIG_ICON_KEYS)[number];

export type JigIconRegistry = Record<JigIconKey, IconifyIcon | JigIconEntry>;

export type JigCustomIconRegistry = Record<JigIconKey, IconType>;

export const JIG_ICON_REGISTRY = new InjectionToken<JigIconRegistry | JigCustomIconRegistry>(
  'JIG_ICON_REGISTRY'
);

export const JIG_CUSTOM_ICONS = new InjectionToken<boolean>('JIG_CUSTOM_ICONS');

export function withCustomIcons(registry: JigCustomIconRegistry): JigFeature {
  return {
    providers: [
      { provide: JIG_ICON_REGISTRY, useValue: registry },
      { provide: JIG_CUSTOM_ICONS, useValue: true },
    ],
  };
}
