import { computed, Directive, signal } from '@angular/core';

import { JigBase } from './base';

import type { OnInit, OutputEmitterRef, Signal } from '@angular/core';
import type { NotificationCloseReason, NotificationRegionItem } from '@awdlab/jig/utils-ng';
import type { ControlName } from '@awdlab/jig-themes/templates';

type LiveMode = 'polite' | 'assertive' | 'off';

/**
 * Auto-hide timer, pausing and live-region semantics shared by `jig-toast` and `jig-snackbar`.
 *
 * @internal
 */
@Directive({
  host: {
    '(mouseenter)': 'setHovered(true)',
    '(mouseleave)': 'setHovered(false)',
    '(focusin)': 'setFocused(true)',
    '(focusout)': 'focusLeave($event)',
    '(keydown.escape)': 'onEscape($event)',
    '[attr.role]': 'role()',
    '[attr.aria-live]': 'liveMode()',
    'aria-atomic': 'true',
  },
})
export abstract class NotificationControlBase<C extends ControlName>
  extends JigBase<C>
  implements NotificationRegionItem, OnInit
{
  public abstract readonly closable: Signal<boolean | undefined>;
  public abstract readonly autoHide: Signal<number | false | undefined>;
  public abstract readonly ariaLive: Signal<LiveMode | undefined>;
  public abstract readonly closed: OutputEmitterRef<NotificationCloseReason>;

  /** Resolved live-region politeness — explicit `ariaLive`, else derived from the color. */
  protected readonly liveMode = computed<LiveMode>(() => {
    const color: string | undefined = this.color();
    return this.ariaLive() || (color === 'error' || color === 'warning' ? 'assertive' : 'polite');
  });

  /** Landmark role paired with the live-region politeness — `alert` when assertive, else `status`. */
  protected readonly role = computed(() => (this.liveMode() === 'assertive' ? 'alert' : 'status'));

  /** Auto-hide duration in ms, or 0 when auto-hide is disabled. */
  protected readonly autoHideMs = computed(() => Math.max(0, this.autoHide() || 0));

  protected readonly paused = signal(false);

  private _closeTimeout?: ReturnType<typeof setTimeout>;
  private _remaining = 0;
  private _startedAt = 0;
  private _hovered = false;
  private _focused = false;
  private _regionPaused = false;

  public ngOnInit(): void {
    this._remaining = this.autoHideMs();
    this.startHideTimer();
  }

  /** Whether hovering freezes the timer; keyboard focus always does (WCAG 2.2.1). */
  protected pausesOnHover(): boolean {
    return true;
  }

  private startHideTimer(): void {
    if (this._closeTimeout !== undefined) {
      return;
    }
    if (this._remaining <= 0) {
      // Started before, so a pause used up the remaining time; otherwise auto-hide is disabled.
      if (this._startedAt > 0) {
        this.close('timeout');
      }
      return;
    }
    this._startedAt = performance.now();
    this.paused.set(false);
    this._closeTimeout = setTimeout(() => this.close('timeout'), this._remaining);
  }

  private pauseHideTimer(): void {
    if (this._closeTimeout === undefined) {
      return;
    }
    clearTimeout(this._closeTimeout);
    this._closeTimeout = undefined;
    this._remaining -= performance.now() - this._startedAt;
    this.paused.set(true);
  }

  private updatePause(): void {
    if (this._regionPaused || this._focused || (this._hovered && this.pausesOnHover())) {
      this.pauseHideTimer();
    } else {
      this.startHideTimer();
    }
  }

  /** How much of the auto-hide time has passed, in ms. */
  protected elapsedMs(): number {
    const running = this._closeTimeout === undefined ? 0 : performance.now() - this._startedAt;
    return this.autoHideMs() - this._remaining + running;
  }

  /** Moves DOM focus to the notification root (used by the region's roving/hotkey navigation). */
  public focus(): void {
    this.element.nativeElement.focus();
  }

  /** Freezes the timer because the notification region as a whole holds focus. */
  public regionPause(): void {
    this._regionPaused = true;
    this.updatePause();
  }

  /** Releases the region-level freeze; resumes unless still hovered/focused. */
  public regionResume(): void {
    this._regionPaused = false;
    this.updatePause();
  }

  protected close(reason: NotificationCloseReason): void {
    this.closed.emit(reason);
    clearTimeout(this._closeTimeout);
  }

  protected onEscape(event: Event): void {
    if (this.closable()) {
      // Keeps a surrounding modal dialog open.
      event.preventDefault();
      this.close('dismiss');
    }
  }

  protected setHovered(hovered: boolean): void {
    this._hovered = hovered;
    this.updatePause();
  }

  protected setFocused(focused: boolean): void {
    this._focused = focused;
    this.updatePause();
  }

  protected focusLeave(event: FocusEvent): void {
    // focusout bubbles; ignore focus moving between the notification's own children.
    if (!this.element.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.setFocused(false);
    }
  }
}
