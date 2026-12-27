import { DestroyRef, Directive, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { ValueControlBase } from '@awdlab/jig/base';
import { JigPopover } from '@awdlab/jig/popover';
import { JigError } from '@awdlab/jig/utils';

import type { JigFilterMode } from './types';
import type { Signal } from '@angular/core';
import type { Anchor } from '@awdlab/jig/api/ng';
import type { ControlName } from '@awdlab/jig-themes/templates';

/**
 * Editing state and popover handling shared by `jig-filter-field` and `jig-filter-builder`.
 *
 * @internal
 */
@Directive()
export abstract class FilterControlBase<
  C extends ControlName,
  TConfig extends object,
> extends ValueControlBase<C, TConfig | null> {
  public abstract readonly mode: Signal<JigFilterMode>;
  public abstract readonly anchor: Signal<Anchor | null>;
  public abstract readonly autoApply: Signal<boolean>;
  public abstract readonly autoApplyDebounce: Signal<number>;

  /** Names the control in error messages. */
  protected abstract readonly errorArea: string;

  private readonly _popover = viewChild(JigPopover);

  /** The config being edited; reaches `value` after the debounce, or through {@link apply} in manual mode. */
  protected readonly workingConfig = signal<TConfig | null>(null);

  /** The config that {@link cancelChanges} restores. */
  private _snapshotConfig: TConfig | null = null;
  private _debounceTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    super();

    // A config written from outside replaces the rows. The control's own commits already hold that
    // config in workingConfig, a pending debounce means the user is mid-edit, and in manual mode a
    // touched editor keeps its pending rows.
    effect(() => {
      const config = this.value() ?? null;
      untracked(() => {
        if (!this.autoApply() && this.workingConfig() != null) {
          return;
        }
        if (this._debounceTimer != null || config === this.workingConfig()) {
          return;
        }
        this.startEditing(config);
      });
    });

    inject(DestroyRef).onDestroy(() => this.cancelDebounce());
  }

  private startEditing(config: TConfig | null): void {
    this.workingConfig.set(config);
    this._snapshotConfig = structuredClone(config);
  }

  private cancelDebounce(): void {
    if (this._debounceTimer != null) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
    }
  }

  /** Changes the edited config and, unless in manual mode, commits it after the debounce. */
  protected updateWorkingConfig(config: TConfig | null): void {
    this.workingConfig.set(config);
    if (!this.autoApply()) {
      return;
    }
    this.cancelDebounce();
    const debounceMs = this.autoApplyDebounce();
    if (debounceMs > 0) {
      this._debounceTimer = setTimeout(() => {
        this._debounceTimer = null;
        this.value.set(this.workingConfig());
      }, debounceMs);
    } else {
      this.value.set(config);
    }
  }

  /** Applies the working config (manual mode). */
  protected apply(): void {
    const config = this.workingConfig();
    this.value.set(config);
    this._snapshotConfig = structuredClone(config);
    this.closePopover();
  }

  /** Cancels changes and restores the snapshot (manual mode). */
  protected cancelChanges(): void {
    this.cancelDebounce();
    this.workingConfig.set(structuredClone(this._snapshotConfig));
    this.closePopover();
  }

  protected clear(): void {
    this.updateWorkingConfig(null);
    if (!this.autoApply()) {
      this.value.set(null);
      this._snapshotConfig = null;
    }
    this.closePopover();
  }

  /** Shows the filter popup. Only works when `mode` is not `inline`. */
  public show(): void {
    if (this.mode() === 'inline') {
      throw new JigError(this.errorArea, 'Cannot open an inline filter.');
    }
    if (this.mode() === 'headless' && !this.anchor()) {
      throw new JigError(this.errorArea, 'Headless mode requires an [anchor] input.');
    }
    const popover = this._popover();
    if (!popover) {
      throw new JigError(this.errorArea, 'Popover is not available.');
    }
    this.startEditing(this.value() ?? null);
    popover.show();
  }

  /** Hides the filter popup. Only works when `mode` is not `inline`. */
  public hide(): void {
    if (this.mode() === 'inline') {
      throw new JigError(this.errorArea, 'Cannot close an inline filter.');
    }
    this._popover()?.hide();
  }

  private closePopover(): void {
    if (this.mode() !== 'inline') {
      this.hide();
    }
  }

  protected onTriggerClick(): void {
    if (!this.disabled() && !this.readonly()) {
      this.show();
    }
  }

  protected onTriggerKeyDown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    event.stopPropagation();
    event.preventDefault();
    if (this._popover()?.open()) {
      this.hide();
    } else {
      this.onTriggerClick();
    }
  }

  /** `Enter` in a value input finishes the edit, without submitting a surrounding form. */
  protected onValueEnter(event: Event): void {
    if (this.mode() !== 'inline') {
      event.stopPropagation();
      event.preventDefault();
      this.hide();
    }
  }
}
