import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, inject, input, output } from '@angular/core';
import { provideSelf, JigPt } from '@awdlab/jig/base';
import { JigButton } from '@awdlab/jig/button';
import { I18n } from '@awdlab/jig/i18n';
import { JigIcon } from '@awdlab/jig/icon';
import { toastControlTemplate } from '@awdlab/jig-themes/templates/toast';

import { DEFAULT_TOAST_OPTIONS } from './defaults';
import { ToastTemplates } from './toast-templates';

import type { NotificationCloseReason } from '@awdlab/jig/utils-ng';
import type { IconType } from '@awdlab/jig-custom-types';

/**
 * @category control
 */
@Component({
  selector: 'jig-toast',
  templateUrl: './toast.html',
  imports: [NgTemplateOutlet, JigPt, JigButton, JigIcon],
  providers: [provideSelf(JigToast)],
  host: {
    '[animate.enter]': "theme.class('anim-enter')",
    '[animate.leave]': "theme.class('anim-leave')",
  },
})
export class JigToast extends ToastTemplates {
  protected readonly theme = this.injectThemeTemplate(toastControlTemplate, 'root');
  protected readonly i18n = inject(I18n).translations;

  /** The toast header text. For richer markup use {@link templateHeader} instead. */
  public readonly header = input<string>();
  /** The toast body text. For richer markup use {@link templateContent} instead. */
  public readonly content = input<string>();

  /**
   * Politeness of the live region used to announce the toast to assistive tech.
   * When omitted, it is derived from {@link color}: `error`/`warning` announce as
   * `assertive` (mapped to `role="alert"`), everything else as `polite`
   * (`role="status"`).
   */
  public readonly ariaLive = input<'polite' | 'assertive' | 'off'>();

  /** Icon to display alongside the toast content. */
  public readonly icon = input<IconType>();
  /** Icon for the close button. */
  public readonly iconClose = input<IconType>();
  /**
   * Whether the toast renders a close button and can be dismissed by the user
   * (e.g. via the close button or `Escape`).
   * @default false
   */
  public readonly closable = input(DEFAULT_TOAST_OPTIONS.closable, { transform: booleanAttribute });
  /**
   * Time in milliseconds before the toast auto-hides, or `false` to disable
   * auto-hiding. The timer pauses while the toast is hovered or focused.
   * @default 5000
   */
  public readonly autoHide = input<number | false | undefined>(DEFAULT_TOAST_OPTIONS.autoHide);

  /** Emitted when the toast is dismissed, whether by the user or the auto-hide timer. */
  public readonly closed = output<NotificationCloseReason>();
}
