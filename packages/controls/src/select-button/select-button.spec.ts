import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig-themes/nova';
import { beforeEach, describe, expect, it } from 'vitest';

import { JigSelectButton } from './select-button';

@Component({
  imports: [JigSelectButton],
  template: `
    <jig-select-button
      orientation="horizontal"
      [options]="options"
      [(value)]="value"
      [allowUnselect]="allowUnselect()"
      [readonly]="readonly()"
    />
  `,
})
class Host {
  readonly options = [
    { label: 'List', value: 'list' },
    { label: 'Grid', value: 'grid' },
    { label: 'Map', value: 'map' },
  ];
  readonly value = signal<string | null>('list');
  readonly allowUnselect = signal(false);
  readonly readonly = signal(false);
}

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [provideJigControls({ theme: { preset: nova }, disableAnimations: true })],
  });
});

function setup(inputs: { allowUnselect?: boolean; readonly?: boolean } = {}) {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  host.allowUnselect.set(inputs.allowUnselect ?? false);
  host.readonly.set(inputs.readonly ?? false);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const buttons = Array.from(root.querySelectorAll('button'));
  const press = (index: number, key: string) => {
    buttons[index]!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    );
    fixture.detectChanges();
  };
  const click = (index: number) => {
    buttons[index]!.click();
    fixture.detectChanges();
  };
  const attrs = (name: string) => buttons.map(button => button.getAttribute(name));
  return { host, group: root.querySelector('jig-button-group')!, press, click, attrs };
}

describe('jig-select-button', () => {
  it('is a radio group whose arrow keys select', () => {
    const { host, group, press, click, attrs } = setup();
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(attrs('role')).toEqual(['radio', 'radio', 'radio']);
    expect(attrs('aria-checked')).toEqual(['true', 'false', 'false']);
    expect(attrs('aria-readonly')).toEqual([null, null, null]);

    press(0, 'ArrowRight');
    expect(host.value()).toBe('grid');
    expect(attrs('aria-checked')).toEqual(['false', 'true', 'false']);
    expect(attrs('tabindex')).toEqual(['-1', '0', '-1']);
    press(1, 'End');
    expect(host.value()).toBe('map');

    click(2);
    expect(host.value()).toBe('map');
    expect(attrs('aria-checked')).toEqual(['false', 'false', 'true']);
  });

  it('does not select while readonly', () => {
    const { host, group, press, click, attrs } = setup({ readonly: true });
    expect(group.getAttribute('aria-readonly')).toBe('true');
    press(0, 'ArrowRight');
    click(2);
    expect(host.value()).toBe('list');
    expect(attrs('tabindex')).toEqual(['-1', '0', '-1']);
  });

  it('uses pressed buttons that clear the value with allowUnselect', () => {
    const { host, group, press, click, attrs } = setup({ allowUnselect: true });
    expect(group.getAttribute('role')).toBe('group');
    expect(attrs('role')).toEqual([null, null, null]);
    expect(attrs('aria-checked')).toEqual([null, null, null]);
    expect(attrs('aria-pressed')).toEqual(['true', 'false', 'false']);

    press(0, 'ArrowRight');
    expect(host.value()).toBe('list');

    click(0);
    expect(host.value()).toBeNull();
    expect(attrs('aria-pressed')).toEqual(['false', 'false', 'false']);
    click(0);
    expect(host.value()).toBe('list');
  });
});
