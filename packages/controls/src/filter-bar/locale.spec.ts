import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { JigFilterBuilder } from '@awdlab/jig/filter-builder';
import { I18n } from '@awdlab/jig/i18n';
import { nova } from '@awdlab/jig-themes/nova';
import { describe, expect, it } from 'vitest';

import { JigFilterBar } from './filter-bar';

@Component({
  imports: [JigFilterBar, JigFilterBuilder],
  template: `
    <jig-filter-bar [properties]="properties" />
    <jig-filter-builder [properties]="properties" [value]="value" />
  `,
})
class Host {
  protected readonly properties = [{ key: 'joined', label: 'Joined', dataType: 'date' as const }];
  public readonly bar = viewChild.required(JigFilterBar);
  public readonly value = {
    matchMode: 'all' as const,
    conditions: [{ property: 'joined', operator: 'isEqual' as const, rawValue: '2026-12-24' }],
  };
}

describe('filter dates', () => {
  it('show in the language set for jig, in the chip and in the summary', async () => {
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
    const text = (selector: string) => host.querySelector(selector)?.textContent;
    await fixture.whenStable();
    fixture.componentInstance.bar()['filterConfig'].set(fixture.componentInstance.value);
    await fixture.whenStable();
    expect(text('jig-chip')).toContain('24.12.2026');
    expect(text('jig-filter-builder [role="button"]')).toContain('24.12.2026');

    TestBed.inject(I18n).setLanguage('en');
    await fixture.whenStable();
    expect(text('jig-chip')).toContain('12/24/2026');
    expect(text('jig-filter-builder [role="button"]')).toContain('12/24/2026');
  });
});
