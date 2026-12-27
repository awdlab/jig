import { TemplateRef } from '@angular/core';

import type { NotificationCloseReason, NotificationRef } from '@awdlab/jig/utils-ng';
import type { CustomColor, IconType } from '@awdlab/jig-custom-types';

export type HeaderTemplateType = {
  header?: string;
  closable: boolean;
  closeToast: () => void;
};

export type ContentTemplateType = {
  content?: string;
};

export type JigToastOptionsMeta = {
  closable?: boolean;
  color?: CustomColor;
  icon?: IconType;
  iconClose?: IconType;
  autoHide?: number | false;
};

export type JigToastOptions = JigToastOptionsMeta & {
  header?: string;
  content?: string;
  headerTemplate?: TemplateRef<HeaderTemplateType>;
  contentTemplate?: TemplateRef<ContentTemplateType>;
};

export type JigToastCloseReason = NotificationCloseReason;

export type JigToastRef = NotificationRef;
