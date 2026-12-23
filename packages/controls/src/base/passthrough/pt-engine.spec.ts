import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { JigButton } from '@awdlab/jig/button';
import { nova } from '@awdlab/jig-themes/nova';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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
