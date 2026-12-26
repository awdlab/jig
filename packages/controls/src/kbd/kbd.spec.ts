import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type JigConfigInit, provideJigControls } from '@awdlab/jig/api/ng';
import { JigActionButton } from '@awdlab/jig/button';
import { nova } from '@awdlab/jig-themes/nova';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { JigKbd } from './kbd';

@Component({
  imports: [JigKbd],
  // Literal modifiers, so the expectation holds wherever the suite runs — `mod`
  // renders ⌘ on macOS and ⌃ everywhere else.
  template: `<jig-kbd shortcut="ctrl+shift+a" />`,
})
class KbdHost {}

@Component({
  imports: [JigActionButton, JigKbd],
  template: `
    <jig-action-button [config]="{ label: 'Save', value: 1, shortcut: 'ctrl+s' }" />
    <jig-kbd shortcut="ctrl+s" [keyNames]="false" />
  `,
})
class KeyNamesHost {}

function configure(config: JigConfigInit = {}) {
  TestBed.configureTestingModule({
    providers: [
      provideJigControls({ theme: { preset: nova }, disableAnimations: true, ...config }),
    ],
  });
}

/** The key names depend on the platform the suite runs on. */
beforeEach(() => {
  Object.defineProperty(navigator, 'platform', { value: 'Win32', configurable: true });
  Object.defineProperty(navigator, 'userAgentData', { value: undefined, configurable: true });
});

afterEach(() => {
  Reflect.deleteProperty(navigator, 'platform');
  Reflect.deleteProperty(navigator, 'userAgentData');
});

describe('JigKbd', () => {
  it('renders the shortcut glyphs inside a kbd element', () => {
    configure();
    const fixture = TestBed.createComponent(KbdHost);
    fixture.detectChanges();
    const kbd = fixture.nativeElement.querySelector('kbd') as HTMLElement;
    expect(kbd.textContent?.trim()).toBe('⌃⇧A');
  });

  it('takes key names for the whole app from the config, in the active language', async () => {
    configure({ language: 'de', defaults: { kbd: { keyNames: true } } });
    const fixture = TestBed.createComponent(KeyNamesHost);
    fixture.detectChanges();
    await fixture.whenStable();
    const [button, own] = fixture.nativeElement.querySelectorAll('kbd') as HTMLElement[];

    await vi.waitFor(() => expect(button?.textContent?.trim()).toBe('Strg S'));
    expect(own?.textContent?.trim()).toBe('⌃S');
  });
});
