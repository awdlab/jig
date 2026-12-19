import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { JigCalendar } from '@awdlab/jig/calendar';
import { I18n } from '@awdlab/jig/i18n';
import { nova } from '@awdlab/jig-themes/nova';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { JigMaskInput } from './mask-input';
import { getDateOrTimeMask } from './masks-date-time';

import type { MaskInputCfg } from './types';

@Component({
  imports: [JigMaskInput, JigCalendar],
  template: `
    <jig-mask-input [mask]="mask()" [describedBy]="describedBy()" />
    <jig-calendar [describedBy]="describedBy()" />
  `,
})
class Host {
  public readonly mask = signal<MaskInputCfg>(getDateOrTimeMask('HH:mm'));
  public readonly describedBy = signal<string | null>('hint-1');
}

beforeEach(() => {
  // I18n seeds from `<html lang>`, which a language switch in an earlier test wrote.
  document.documentElement.lang = '';
  TestBed.configureTestingModule({
    providers: [
      provideJigControls({ theme: { preset: nova }, disableAnimations: true }, withDefaultIcons()),
    ],
  });
});

async function setup() {
  const fixture = TestBed.createComponent(Host);
  const i18n = TestBed.inject(I18n);
  // signal-translate echoes the flat key back until translations are loaded.
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(i18n.translations._unsafe['maskInput_segment_minute']()).toBe('Minute');
  });
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const mask = root.querySelector('jig-mask-input') as HTMLElement;
  const labels = () =>
    Array.from(mask.querySelectorAll('[role="spinbutton"]'), el => el.getAttribute('aria-label'));
  return { fixture, root, mask, labels, i18n, host: fixture.componentInstance };
}

describe('jig-mask-input a11y', () => {
  it('sets describedBy as aria-describedby on the proxy input', async () => {
    const { fixture, mask, host } = await setup();
    const proxy = mask.querySelector('input')!;
    expect(proxy.getAttribute('aria-describedby')).toBe('hint-1');

    host.describedBy.set(null);
    fixture.detectChanges();
    expect(proxy.hasAttribute('aria-describedby')).toBe(false);
  });

  it('passes describedBy through the calendar to its date input', async () => {
    const { root } = await setup();
    const proxy = root.querySelector('jig-calendar jig-mask-input input')!;
    expect(proxy.getAttribute('aria-describedby')).toBe('hint-1');
  });

  it('labels date/time sections from i18n and follows a language switch', async () => {
    const { fixture, mask, labels, i18n } = await setup();
    expect(labels()).toEqual(['Hour', 'Minute']);
    expect(mask.textContent).toContain('Hour, 0 to 23');

    i18n.setLanguage('de');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(labels()).toEqual(['Stunde', 'Minute']);
    });
    expect(mask.textContent).toContain('Stunde, 0 bis 23');
  });

  it('keeps the name of custom segments', async () => {
    const { fixture, labels, host } = await setup();
    host.mask.set([{ kind: 'number', segment: 'Floor', min: 0, max: 9 }]);
    fixture.detectChanges();
    expect(labels()).toEqual(['Floor']);
  });
});
