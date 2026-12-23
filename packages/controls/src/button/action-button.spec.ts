import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { JigActionButton } from '@awdlab/jig/button';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { nova } from '@awdlab/jig-themes/nova';
import { beforeEach, describe, expect, it } from 'vitest';

import type { JigActionButtonConfig } from '@awdlab/jig/api';

describe('action button accessible name', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideJigControls(
          { theme: { preset: nova }, disableAnimations: true },
          withDefaultIcons()
        ),
      ],
    });
  });

  it('uses ariaLabel when set, else the label of an icon-only button', () => {
    const fixture = TestBed.createComponent(JigActionButton<string>);
    const name = (config: Partial<JigActionButtonConfig<string>>) => {
      fixture.componentRef.setInput('config', { label: 'Undo', value: 'undo', ...config });
      fixture.detectChanges();
      TestBed.tick();
      return fixture.nativeElement.querySelector('button').getAttribute('aria-label');
    };

    expect(name({})).toBeNull();
    expect(name({ defaultIcon: 'dialog-close' })).toBe('Undo');
    expect(name({ defaultIcon: 'dialog-close', ariaLabel: 'Undo Apple' })).toBe('Undo Apple');
    expect(name({ ariaLabel: () => 'Undo Banana' })).toBe('Undo Banana');
    expect(name({})).toBeNull();
  });
});
