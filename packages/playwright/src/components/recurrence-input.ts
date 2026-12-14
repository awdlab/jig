import { expect, type Locator } from '@playwright/test';
import { recurrenceInputControlTemplate } from '@awdlab/jig-themes/templates/recurrence-input';
import type { RecurrenceWeekday } from '@awdlab/jig/recurrence-input';
import { themeClasses } from '../utils/theme.js';
import { JigCalendarHarness } from './calendar.js';
import { JigNumberInputHarness } from './number-input.js';
import { JigRadioHarness } from './radio.js';
import { JigSelectHarness } from './select.js';
import { JigToggleButtonHarness } from './toggle-button.js';
import { JigHarness } from '../harness.js';

export class JigRecurrenceInputHarness extends JigHarness {
  public readonly classes = themeClasses(recurrenceInputControlTemplate);

  public readonly field: Locator;
  public readonly summary: Locator;
  /** The panel: the inline container, or the popover content in field mode. */
  public readonly panel: Locator;
  public readonly start: JigCalendarHarness;
  public readonly frequency: JigSelectHarness;
  public readonly interval: JigNumberInputHarness;
  public readonly count: JigNumberInputHarness;
  public readonly until: JigCalendarHarness;
  public readonly weekdays: Locator;
  public readonly monthlyGroup: Locator;
  public readonly endGroup: Locator;
  public readonly preview: Locator;
  public readonly previewItems: Locator;

  constructor(locator: Locator) {
    super(locator);
    const dep = (name: string) =>
      locator.locator(`.jig-${recurrenceInputControlTemplate.scope}-${name}`);
    this.field = locator.locator(this.classes['input-field']);
    this.summary = locator.locator(this.classes.summary);
    this.panel = locator.locator(this.classes.panel);
    this.start = new JigCalendarHarness(dep('start'));
    this.frequency = new JigSelectHarness(dep('frequency'));
    this.interval = new JigNumberInputHarness(dep('interval'));
    this.count = new JigNumberInputHarness(dep('count'));
    this.until = new JigCalendarHarness(dep('until'));
    this.weekdays = locator.locator(this.classes.weekdays);
    this.monthlyGroup = dep('monthly');
    this.endGroup = dep('end');
    this.preview = locator.locator(this.classes.preview);
    this.previewItems = locator.locator(this.classes['preview-item']);
  }

  public weekday(day: RecurrenceWeekday): JigToggleButtonHarness {
    return new JigToggleButtonHarness(this.locator.getByTestId(`recurrence-weekday-${day}`));
  }

  public monthly(mode: 'day' | 'weekday'): JigRadioHarness {
    return new JigRadioHarness(this.locator.getByTestId(`recurrence-monthly-${mode}`));
  }

  public end(mode: 'never' | 'until' | 'count'): JigRadioHarness {
    return new JigRadioHarness(this.locator.getByTestId(`recurrence-end-${mode}`));
  }

  public async open(): Promise<void> {
    await this.field.click();
    await this.expectOpened();
  }

  /** Waits on the field's `aria-expanded` as well, so a following Escape can't race the opening. */
  public async expectOpened(opened = true): Promise<void> {
    await expect(this.field).toHaveAttribute('aria-expanded', String(opened));
    await expect(this.panel).toBeVisible({ visible: opened });
  }

  /** Picks a unit by its label, e.g. `weeks` or `Does not repeat`. */
  public async setFrequency(label: string): Promise<void> {
    await this.frequency.open();
    await this.frequency.clickItemByText(label);
  }

  /** Types `n` into the interval input and commits it. */
  public async setInterval(n: number): Promise<void> {
    await this.interval.fill(String(n));
    await this.interval.press('Enter');
  }

  public toggleWeekday(day: RecurrenceWeekday): Promise<void> {
    return this.weekday(day).click();
  }

  public expectSummary(text: string | RegExp): Promise<void> {
    return expect(this.summary).toHaveText(text, { useInnerText: true });
  }

  public expectPreview(texts: (string | RegExp)[]): Promise<void> {
    return expect(this.previewItems).toHaveText(texts);
  }
}
