import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { I18n } from '@awdlab/jig/i18n';
import { nova } from '@awdlab/jig-themes/nova';
import { describe, expect, it } from 'vitest';

import { JigCalendar } from './calendar';

@Component({
  imports: [JigCalendar],
  template: `<jig-calendar inline [value]="date" />`,
})
class Host {
  protected readonly date = new Date(2026, 11, 24);
}

describe('jig-calendar locale', () => {
  it('names the grid and the days in the language set for jig', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideJigControls(
          { theme: { preset: nova }, disableAnimations: true, language: 'de' },
          withDefaultIcons()
        ),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    const host = fixture.nativeElement as HTMLElement;
    const names = () => [
      host.querySelector('[role="grid"]')?.getAttribute('aria-label'),
      host.querySelector('[aria-selected="true"] button')?.getAttribute('aria-label'),
    ];
    await fixture.whenStable();
    expect(names()).toEqual(['Dezember 2026', 'Donnerstag, 24. Dezember 2026']);

    TestBed.inject(I18n).setLanguage('en');
    await fixture.whenStable();
    expect(names()).toEqual(['December 2026', 'Thursday, December 24, 2026']);
  });
});
