import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig-themes/nova';
import { expect, it } from 'vitest';

import { JigMaskInput } from './mask-input';

@Component({
  imports: [FormField, JigMaskInput],
  template: `<jig-mask-input mask="timeShort" [formField]="f.time" />`,
})
class Host {
  public readonly model = signal<{ time: string | null }>({ time: null });
  public readonly f = form(this.model);
}

it('writes a completed mask to a signal-forms field before the event ends', () => {
  TestBed.configureTestingModule({
    providers: [provideJigControls({ theme: { preset: nova }, disableAnimations: true })],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const proxy = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  const { model } = fixture.componentInstance;

  for (const data of '123') {
    proxy.dispatchEvent(new InputEvent('beforeinput', { data, cancelable: true }));
    fixture.detectChanges();
  }
  expect(model().time).toBeNull();

  proxy.dispatchEvent(new InputEvent('beforeinput', { data: '4', cancelable: true }));
  expect(model().time).toBe('12:34');

  proxy.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
  expect(model().time).toBeNull();
});
