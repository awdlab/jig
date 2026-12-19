import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { nova } from '@awdlab/jig-themes/nova';
import { beforeEach, describe, expect, it } from 'vitest';

import { JigSelect } from './select';

import type { JigItem } from '@awdlab/jig/api';

const ITEMS: JigItem<unknown, string | number>[] = [
  { label: 'Empty', value: '' },
  { label: 'Zero', value: 0 },
  { label: 'Alpha', value: 'a' },
  { label: 'Beta', value: 'b' },
];

@Component({
  imports: [JigSelect],
  template: `
    <jig-select #single [options]="options" [(value)]="single_" />
    <jig-select #multi [options]="options" [multiple]="true" [(value)]="multi_" />
  `,
})
class Host {
  public options = ITEMS;
  public single_ = signal<string | number | null>(null);
  public multi_ = signal<(string | number)[] | null>([]);
  public single = viewChild.required<JigSelect<string | number>>('single');
  public multi = viewChild.required<JigSelect<string | number, false, true>>('multi');
}

@Component({
  imports: [JigSelect],
  template: `
    <jig-select #select [options]="options" [multiple]="true">
      <ng-template #footer><button type="button">Add new…</button></ng-template>
    </jig-select>
  `,
})
class FooterHost {
  public options = ITEMS;
  public select = viewChild.required<JigSelect<string | number, false, true>>('select');
}

const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

async function settle(fixture: { detectChanges: () => void; whenStable: () => Promise<unknown> }) {
  fixture.detectChanges();
  await frame();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('jig-select value identity', () => {
  beforeEach(() => {
    // jsdom implements neither Element.scrollTo nor the Popover API.
    Element.prototype.scrollTo ??= () => undefined;
    HTMLElement.prototype.togglePopover ??= function togglePopover(this: HTMLElement) {
      return true;
    };
    HTMLElement.prototype.showPopover ??= () => undefined;
    HTMLElement.prototype.hidePopover ??= () => undefined;

    TestBed.configureTestingModule({
      providers: [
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
    const root = fixture.nativeElement as HTMLElement;
    const [single, multi] = Array.from(root.querySelectorAll<HTMLElement>('jig-select'));
    const text = (el: HTMLElement | undefined) =>
      el?.querySelector('[role="combobox"]')?.textContent?.replace(/\s+/g, ' ').trim();
    return { fixture, host: fixture.componentInstance, single, multi, text };
  }

  describe('falsy option values', () => {
    it.each([
      ['', 'Empty'],
      [0, 'Zero'],
    ])('single mode displays the option with value %j', async (value, label) => {
      const { fixture, host, single, text } = setup();

      host.single_.set(value);
      await settle(fixture);

      expect(text(single)).toBe(label);
    });

    it('multiple mode displays options with value "" and 0', async () => {
      const { fixture, host, multi, text } = setup();

      host.multi_.set(['', 0]);
      await settle(fixture);

      expect(text(multi)).toContain('Empty');
      expect(text(multi)).toContain('Zero');
    });

    it('an option with value "" is not an empty selection', async () => {
      const { fixture, host, single } = setup();

      host.single_.set('');
      await settle(fixture);

      expect(host.single().empty()).toBe(false);
      expect(single.querySelector('[role="combobox"]')?.className).not.toMatch(/empty/);
    });

    it.each([
      ['', 'Empty'],
      [0, 'Zero'],
    ])('marks the option with value %j as selected in the list', async (value, label) => {
      const { fixture, host } = setup();

      host.single_.set(value);
      await settle(fixture);
      host.single().show();
      await settle(fixture);

      const options = Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="option"]')
      );
      const selected = options.filter(o => o.getAttribute('aria-selected') === 'true');
      expect(selected.map(o => o.textContent?.trim())).toEqual([label]);
    });

    it('marks falsy options as selected in multiple mode', async () => {
      const { fixture, host } = setup();

      host.multi_.set(['', 0]);
      await settle(fixture);
      host.multi().show();
      await settle(fixture);

      const options = Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="option"]')
      );
      const selected = options.filter(o => o.getAttribute('aria-selected') === 'true');
      expect(selected.map(o => o.textContent?.trim())).toEqual(['Empty', 'Zero']);
    });
  });

  describe('multiple with an unknown value', () => {
    it('does not throw and skips the unknown value in the display', async () => {
      const { fixture, host, multi, text } = setup();

      host.multi_.set(['a', 'gone']);
      await expect(settle(fixture)).resolves.toBeUndefined();

      expect(text(multi)).toContain('Alpha');
      expect(text(multi)).not.toContain('gone');
    });

    it('renders no selection when every value is unknown', async () => {
      const { fixture, host, multi, text } = setup();

      host.multi_.set(['gone']);
      await settle(fixture);

      expect(text(multi)).toBe('');
    });

    it('keeps the unknown value in the model when the selection changes', async () => {
      const { fixture, host } = setup();

      host.multi_.set(['a', 'gone']);
      await settle(fixture);
      host.multi().show();
      await settle(fixture);

      const beta = Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="option"]')
      ).find(o => o.textContent?.trim() === 'Beta');
      beta?.click();
      await settle(fixture);

      expect(host.multi_()).toEqual(['gone', 'a', 'b']);
    });

    it('keeps the unknown value in the model when nothing is touched', async () => {
      const { fixture, host } = setup();

      host.multi_.set(['gone']);
      await settle(fixture);

      expect(host.multi_()).toEqual(['gone']);
    });
  });

  describe('footer template', () => {
    it('renders below the options inside the open list, not as an option', async () => {
      const fixture = TestBed.createComponent(FooterHost);
      await settle(fixture);
      const root = fixture.nativeElement as HTMLElement;
      expect(root.querySelector('button')).toBeNull();

      fixture.componentInstance.select().show();
      await settle(fixture);

      const button = root.querySelector('button');
      const listbox = root.querySelector('[role="listbox"]');
      expect(button?.textContent).toBe('Add new…');
      expect(button?.closest('[role="option"]')).toBeNull();
      expect(listbox?.compareDocumentPosition(button!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
  });
});
