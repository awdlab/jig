import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { JigButton } from '@awdlab/jig/button';
import { nova } from '@awdlab/jig-themes/nova';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { JigPassthrough } from '@awdlab/jig/base';

@Component({
  imports: [JigButton],
  template: `<button jigButton [pt]="{ root: { $classes: classes() } }">Save</button>`,
})
class PtClassesHost {
  public readonly classes = signal<string | string[]>('');
}

describe('pt $classes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideJigControls({ theme: { preset: nova } })],
    });
    vi.spyOn(console, 'warn');
  });
  afterEach(() => vi.restoreAllMocks());

  it.each<[string | string[], string[]]>([
    ['pt-a ', ['pt-a']],
    ['pt-a  pt-b', ['pt-a', 'pt-b']],
    ['pt-a\n\tpt-b', ['pt-a', 'pt-b']],
    [['pt-a', ''], ['pt-a']],
    [
      ['pt-a pt-b', ' '],
      ['pt-a', 'pt-b'],
    ],
    ['', []],
  ])('applies and removes %j without a warning', async (classes, expected) => {
    const fixture = TestBed.createComponent(PtClassesHost);
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const applied = () => [...button.classList].filter(c => c.startsWith('pt-'));

    fixture.componentInstance.classes.set(classes);
    await fixture.whenStable();
    expect(applied()).toEqual(expected);

    fixture.componentInstance.classes.set('pt-other');
    await fixture.whenStable();
    expect(applied()).toEqual(['pt-other']);
    expect(console.warn).not.toHaveBeenCalled();
  });
});

@Component({
  imports: [JigButton],
  template: `<button jigButton [pt]="pt()">Save</button>`,
})
class PtStylesHost {
  public readonly pt = signal<JigPassthrough<'button'>>({
    root: { $styles: { '--icon-size': '10px', marginLeft: '20px' } },
  });
}

describe('pt $styles', () => {
  it('sets, changes and removes custom properties next to other styles', async () => {
    TestBed.configureTestingModule({
      providers: [provideJigControls({ theme: { preset: nova } })],
    });
    const fixture = TestBed.createComponent(PtStylesHost);
    const { style } = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    await fixture.whenStable();
    expect(style.getPropertyValue('--icon-size')).toBe('10px');
    expect(style.marginLeft).toBe('20px');

    fixture.componentInstance.pt.set({ root: { $styles: { '--icon-size': '12px' } } });
    await fixture.whenStable();
    expect(style.getPropertyValue('--icon-size')).toBe('12px');
    expect(style.marginLeft).toBe('');

    fixture.componentInstance.pt.set({});
    await fixture.whenStable();
    expect(style.length).toBe(0);
  });
});
