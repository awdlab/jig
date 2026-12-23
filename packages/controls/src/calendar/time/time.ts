import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { I18n } from '@awdlab/jig/i18n';
import { JigInputField } from '@awdlab/jig/input-field';
import { type JigNativePicker, JigTimeInput } from '@awdlab/jig/time-input';

import type { JigBaseSafe } from '@awdlab/jig/base';

const pad = (num: number) => String(num).padStart(2, '0');

@Component({
  selector: 'jig-calendar-time',
  templateUrl: './time.html',
  imports: [JigTimeInput, JigInputField],
})
export class JigCalendarTime {
  /** The owning calendar, used for theme pass-through. */
  public readonly component = input.required<JigBaseSafe<'calendar'>>();
  /** The date whose time is edited, or `null` when nothing is selected. */
  public readonly currentValue = input.required<Date | null>();
  /** Whether the time field includes seconds. */
  public readonly showSeconds = input.required({ transform: booleanAttribute });
  /** When the time field uses the platform's own picker, as the calendar's `native`. */
  public readonly native = input<JigNativePicker>('auto');
  /** Emitted with the new date when a complete time is entered. */
  public readonly timeChange = output<Date>();

  private readonly _timeInput = viewChild.required(JigTimeInput);

  protected readonly i18n = inject(I18n).translations;

  protected readonly value = computed(() => {
    const date = this.currentValue();
    if (!date) return null;
    const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
    return this.showSeconds() ? `${time}:${pad(date.getSeconds())}` : time;
  });

  protected onValueChange(value: string | null) {
    if (!value || value === this.value()) {
      return;
    }
    const [hours = 0, minutes = 0, seconds = 0] = value.split(':').map(Number);
    const date = new Date(this.currentValue() ?? new Date());
    date.setHours(hours, minutes, seconds);
    this.timeChange.emit(date);
  }

  /** Replaces a cleared time with the one that is still set. */
  protected restoreTime() {
    const value = this.value();
    if (value) {
      this._timeInput().value.set(value);
    }
  }
}
