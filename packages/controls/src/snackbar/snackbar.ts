import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, inject, input, output } from '@angular/core';
import { provideSelf, JigPt } from '@awdlab/jig/base';
import { JigActionButton, JigButton } from '@awdlab/jig/button';
import { I18n } from '@awdlab/jig/i18n';
import { JigIcon } from '@awdlab/jig/icon';
import { snackbarControlTemplate } from '@awdlab/jig-themes/templates/snackbar';

import { DEFAULT_SNACKBAR_OPTIONS } from './defaults';
import { SnackbarTemplates } from './snackbar-templates';

import type { JigActionButtonConfig } from '@awdlab/jig/api';
import type { NotificationCloseReason } from '@awdlab/jig/utils-ng';
import type { IconType } from '@awdlab/jig-custom-types';

/**
 * @category control
 */
@Component({
  selector: 'jig-snackbar',
  templateUrl: './snackbar.html',
  imports: [NgTemplateOutlet, JigPt, JigButton, JigIcon, JigActionButton],
  providers: [provideSelf(JigSnackbar)],
  host: {
    '[animate.enter]': "theme.class('anim-enter')",
    '[animate.leave]': "theme.class('anim-leave')",
  },
})
export class JigSnackbar extends SnackbarTemplates {
  protected readonly theme = this.injectThemeTemplate(snackbarControlTemplate, 'root');
  protected readonly i18n = inject(I18n).translations;

  /** Heading text shown at the top of the snackbar. Overridden by {@link templateHeader}. */
  public readonly header = input<string>();
  /** Body text of the snackbar. Overridden by {@link templateContent}. */
  public readonly content = input<string>();

  /** Icon shown at the start of the snackbar. */
  public readonly icon = input<IconType>();
  /** Icon used for the close button when {@link closable} is enabled. */
  public readonly iconClose = input<IconType>();
  /**
   * Whether to render a close button that lets the user dismiss the snackbar.
   * @default false
   */
  public readonly closable = input(DEFAULT_SNACKBAR_OPTIONS.closable, {
    transform: booleanAttribute,
  });
  /**
   * Time in ms before the snackbar auto-dismisses, or `false` to keep it open
   * until dismissed manually.
   * @default 5000
   */
  public readonly autoHide = input<number | false | undefined>(DEFAULT_SNACKBAR_OPTIONS.autoHide);

  /** Emitted when the snackbar is dismissed (by the timer, close button, or an action). */
  public readonly closed = output<NotificationCloseReason>();

  // ponytail: snackbar has no [jigKeyboardShortcut] scope, so a config `shortcut` is inert here; add a scope host if needed.
  /**
   * Action buttons rendered at the end of the snackbar. Clicking any action always
   * dismisses the snackbar; its `action` callback fires first. Import the config
   * type from `@awdlab/jig/api`.
   */
  public readonly actions = input<JigActionButtonConfig[]>();
  /**
   * Shows a thin progress bar at the bottom of the snackbar that depletes over the
   * {@link autoHide} duration.
   * @default true
   */
  public readonly showProgress = input(DEFAULT_SNACKBAR_OPTIONS.showProgress ?? true, {
    transform: booleanAttribute,
  });
  /**
   * Pauses the auto-hide timer and progress bar while the snackbar is hovered,
   * resuming from the current position on mouse leave.
   * @default true
   */
  public readonly pauseOnHover = input(DEFAULT_SNACKBAR_OPTIONS.pauseOnHover ?? true, {
    transform: booleanAttribute,
  });

  /**
   * Politeness of the live region used to announce the snackbar to assistive tech.
   * When omitted, it is derived from {@link color}: `error`/`warning` announce as
   * `assertive` (mapped to `role="alert"`), everything else as `polite`
   * (`role="status"`).
   */
  public readonly ariaLive = input<'polite' | 'assertive' | 'off'>();

  /**
   * A visually-hidden severity prefix (e.g. "Error:") announced before the header
   * so screen-reader users get the semantic that sighted users read from color.
   * Only emitted for the known semantic colors.
   */
  protected readonly severityLabel = computed<string | undefined>(() => {
    switch (this.color()) {
      case 'error':
        return this.i18n['snackbar_severity_error']();
      case 'warning':
        return this.i18n['snackbar_severity_warning']();
      case 'success':
        return this.i18n['snackbar_severity_success']();
      case 'info':
        return this.i18n['snackbar_severity_info']();
      default:
        return undefined;
    }
  });

  protected override pausesOnHover(): boolean {
    return this.pauseOnHover();
  }

  /** Moving the snackbar in the DOM restarts the bar's animation, so align it with the timer. */
  protected syncProgress(event: AnimationEvent): void {
    for (const animation of (event.target as HTMLElement).getAnimations()) {
      animation.currentTime = this.elapsedMs();
    }
  }
}
