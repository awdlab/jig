import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { nova } from '@awdlab/jig-themes/nova';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { JigMenu } from './menu';

import type { MenuItem } from './types';

const ITEMS: MenuItem[] = [
  { id: '1', label: 'One' },
  { id: '2', label: 'Two' },
];

@Component({
  imports: [JigMenu],
  template: `
    <button #trigger type="button" (click)="menu.toggle()">Menu</button>
    <jig-menu #menu [popover]="true" [anchor]="trigger" [items]="items()" />
  `,
})
class Host {
  public items = signal(ITEMS);
  public menu = viewChild.required<JigMenu>('menu');
}

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

async function settle(fixture: { detectChanges: () => void; whenStable: () => Promise<unknown> }) {
  fixture.detectChanges();
  await frame();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('jig-menu toggle', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        provideJigControls(
          { theme: { preset: nova }, disableAnimations: true },
          withDefaultIcons()
        ),
      ],
    });
  });

  function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return { fixture, menu: fixture.componentInstance.menu() };
  }

  it('opens, closes and reopens through toggle()', async () => {
    const { fixture, menu } = setup();

    menu.toggle();
    await settle(fixture);
    expect(menu.open()).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="menu"]')).not.toBeNull();

    menu.toggle();
    await settle(fixture);
    expect(menu.open()).toBe(false);

    menu.toggle();
    await settle(fixture);
    expect(menu.open()).toBe(true);
  });

  it('toggles from a click on the trigger button', async () => {
    const { fixture, menu } = setup();
    const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    trigger.click();
    await settle(fixture);
    expect(menu.open()).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    trigger.click();
    await settle(fixture);
    expect(menu.open()).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('mirrors show() and hide()', async () => {
    const { fixture, menu } = setup();

    menu.show();
    await settle(fixture);
    expect(menu.open()).toBe(true);

    menu.hide();
    await settle(fixture);
    expect(menu.open()).toBe(false);
  });

  it('skips disabled items with the arrow keys', async () => {
    const { fixture, menu } = setup();
    fixture.componentInstance.items.set([
      { id: '1', label: 'One' },
      { id: '2', label: 'Two', disabled: true },
      { id: '3', label: 'Three' },
      { id: '4', label: 'Four', disabled: true },
    ]);
    menu.show();
    await settle(fixture);

    const items = [
      ...fixture.nativeElement.querySelectorAll('[role="menuitem"]'),
    ] as HTMLButtonElement[];
    const press = (key: string) =>
      document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

    await vi.waitFor(() => expect(document.activeElement).toBe(items[0]));
    press('ArrowDown');
    expect(document.activeElement).toBe(items[2]);
    press('ArrowDown');
    expect(document.activeElement).toBe(items[0]);
    press('ArrowUp');
    expect(document.activeElement).toBe(items[2]);
    press('ArrowUp');
    expect(document.activeElement).toBe(items[0]);

    press('Home');
    expect(document.activeElement).toBe(items[0]);
    press('End');
    expect(document.activeElement).toBe(items[2]);
  });

  it('marks checkable items with their role and state', async () => {
    const { fixture, menu } = setup();
    const query = (id: string) =>
      [...fixture.nativeElement.querySelectorAll('[role^="menuitem"]')].find(
        (x: HTMLElement) => x.textContent?.trim() === id
      ) as HTMLElement;
    const state = (id: string) => [
      query(id).getAttribute('role'),
      query(id).getAttribute('aria-checked'),
    ];
    const items = (byName: boolean): MenuItem[] => [
      { id: 'name', label: 'Name', type: 'radio', checked: byName },
      { id: 'date', label: 'Date', type: 'radio', checked: !byName },
      { id: 'hidden', label: 'Hidden', checked: false },
      { id: 'unset', label: 'Unset', type: 'checkbox' },
      { id: 'plain', label: 'Plain' },
    ];
    fixture.componentInstance.items.set(items(true));
    menu.show();
    await settle(fixture);

    expect(state('Name')).toEqual(['menuitemradio', 'true']);
    expect(state('Date')).toEqual(['menuitemradio', 'false']);
    expect(state('Hidden')).toEqual(['menuitemcheckbox', 'false']);
    expect(state('Unset')).toEqual(['menuitemcheckbox', 'false']);
    expect(state('Plain')).toEqual(['menuitem', null]);
    expect(query('Plain').querySelector('jig-icon')).toBeNull();

    fixture.componentInstance.items.set(items(false));
    await settle(fixture);
    expect(state('Name')).toEqual(['menuitemradio', 'false']);
    expect(state('Date')).toEqual(['menuitemradio', 'true']);
  });

  it('marks the item of the current route', async () => {
    const { fixture, menu } = setup();
    await TestBed.inject(Router).navigateByUrl('/docs/menu?tab=api#top');
    fixture.componentInstance.items.set([
      { id: 'home', label: 'Home', route: '/' },
      { id: 'docs', label: 'Docs', route: '/docs' },
      { id: 'menu', label: 'Menu', route: '/docs/menu' },
      { id: 'plain', label: 'Plain' },
    ]);
    menu.show();
    await settle(fixture);

    const current = () =>
      [...fixture.nativeElement.querySelectorAll('[aria-current="page"]')].map((x: HTMLElement) =>
        x.textContent?.trim()
      );
    await vi.waitFor(() => expect(current()).toEqual(['Menu']));

    await TestBed.inject(Router).navigateByUrl('/docs');
    await vi.waitFor(() => expect(current()).toEqual(['Docs']));
  });
});
