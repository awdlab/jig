import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig-themes/nova';
import { withPlanner } from '@awdlab/jig-themes/planner';
import { describe, expect, it, vi } from 'vitest';

import { JigPlanner } from './planner';

@Component({
  imports: [JigPlanner],
  template: `<jig-planner view="agenda" timeZone="Europe/Berlin" [items]="[]" />`,
})
class Host {}

describe('JigPlanner i18n', () => {
  it('reads its strings from the jig translations of the active language', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideJigControls({
          theme: { preset: withPlanner(nova) },
          language: 'de',
          disableAnimations: true,
        }),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain('Nichts geplant');
    });
  });
});
