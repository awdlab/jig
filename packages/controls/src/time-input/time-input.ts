import { booleanAttribute, Component, computed, input, viewChild } from '@angular/core';
import { provideSelf, ValueControlBase } from '@awdlab/jig/base';
import { JigInput } from '@awdlab/jig/input';
import { getDateOrTimeMask, JigMaskInput } from '@awdlab/jig/mask-input';
import { inputControlTemplate } from '@awdlab/jig-themes/templates/input';

import { injectNativePicker, type JigNativePicker } from './native';
import { clampTime, formatTime, normalizeTime, parseTime, timeMaskFormat } from './time';

/**
 * A time of day: a mask on desktop, the platform's own picker on touch devices.
 * The value is always `'HH:mm'` (`'HH:mm:ss'` with seconds), whatever the field shows.
 *
 * @category control
 */
@Component({
  selector: 'jig-time-input',
  templateUrl: './time-input.html',
  imports: [JigInput, JigMaskInput],
  providers: [provideSelf(JigTimeInput)],
  host: {
    '[style.display]': '"contents"',
    '[attr.data-native]': 'isNative() ? "" : null',
  },
})
export class JigTimeInput extends ValueControlBase<'timeInput', string | null> {
  /**
   * Whether the time includes seconds: the value becomes `'HH:mm:ss'` and the field shows them.
   * @default false
   */
  public readonly showSeconds = input(false, { transform: booleanAttribute });
  /**
   * The mask pattern of the masked field, such as `'hh:mm a'`. Never changes the form of the value,
   * and the native picker always shows the device's own 12h or 24h format.
   * @default HH:mm
   */
  public readonly format = input('HH:mm');
  /**
   * When to use the platform's own time picker: `auto` on touch devices, `always`, or `never`.
   * @default auto
   */
  public readonly native = input<JigNativePicker>('auto');
  /**
   * The earliest time, as `'HH:mm'` or `'HH:mm:ss'`. An earlier entry is clamped to it.
   * A signal forms `min()` rule binds here automatically.
   * @default null
   */
  public readonly min = input<string | null, string | null | undefined>(null, {
    transform: v => v ?? null,
  });
  /**
   * The latest time, as `'HH:mm'` or `'HH:mm:ss'`. A later entry is clamped to it.
   * A signal forms `max()` rule binds here automatically.
   * @default null
   */
  public readonly max = input<string | null, string | null | undefined>(null, {
    transform: v => v ?? null,
  });
  /**
   * Space-separated ids of elements that describe the control, such as a `jig-hint`'s `controlId`.
   * @default null
   */
  public readonly describedBy = input<string | null>(null);

  public override readonly isFieldControl = true;
  protected readonly theme = this.injectThemeTemplate(inputControlTemplate);

  protected readonly isNative = injectNativePicker(this.native);
  private readonly _mask = viewChild(JigMaskInput);
  private readonly _native = viewChild(JigInput);

  /** A native field always shows the browser's own placeholder, so it is never empty. */
  public override readonly empty = computed(
    () => !this.isNative() && (this._mask()?.empty() ?? this.value() == null)
  );

  protected readonly minTime = computed(() => normalizeTime(this.min(), this.showSeconds()));
  protected readonly maxTime = computed(() => normalizeTime(this.max(), this.showSeconds()));
  private readonly _maskFormat = computed(() => timeMaskFormat(this.format(), this.showSeconds()));
  protected readonly mask = computed(() => getDateOrTimeMask(this._maskFormat()));
  protected readonly maskText = computed(() =>
    formatTime(this.value() ?? null, this._maskFormat())
  );

  protected maskChange(text: string | null) {
    const mask = this._mask();
    if (!text) {
      // The mask also emits `null` while half-filled; only a blank one clears the value.
      if (mask?.empty()) {
        this.value.set(null);
      }
      return;
    }
    const time = parseTime(text, this._maskFormat(), this.showSeconds());
    if (!time) {
      return;
    }
    const clamped = clampTime(time, this.minTime(), this.maxTime());
    this.value.set(clamped);
    const canonical = formatTime(clamped, this._maskFormat());
    if (canonical !== text) {
      mask?.value.set(canonical);
    }
  }

  protected nativeChange(text: string | null) {
    const time = normalizeTime(text, this.showSeconds());
    if (!time) {
      this.value.set(null);
      return;
    }
    const clamped = clampTime(time, this.minTime(), this.maxTime());
    this.value.set(clamped);
    if (clamped !== text) {
      this._native()?.value.set(clamped);
    }
  }

  protected blurred() {
    const mask = this._mask();
    if (mask && !mask.complete()) {
      mask.value.set(this.maskText());
    }
    this.markTouched();
  }

  public override focusFromPointer(event: MouseEvent): boolean {
    if (this.disabled()) {
      return false;
    }
    const native = this._native()?.element.nativeElement;
    if (native) {
      native.focus();
      return true;
    }
    return this._mask()?.focusFromPointer(event) ?? false;
  }

  public override clearValue(): boolean {
    if (this.disabled() || this.readonly()) {
      return false;
    }
    this._mask()?.clearValue();
    this.value.set(null);
    return true;
  }
}
