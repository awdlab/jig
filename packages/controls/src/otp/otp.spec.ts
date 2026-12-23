import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig-themes/nova';
import { expect, it } from 'vitest';

import { JigOtp } from './otp';

@Component({
  imports: [FormField, JigOtp],
  template: `<jig-otp [length]="4" [formField]="f.code" (completed)="completed.push($event)" />`,
})
class Host {
  public readonly model = signal<{ code: string | null }>({ code: null });
  public readonly f = form(this.model);
  public readonly completed: string[] = [];
}

it('writes typed characters to a signal-forms field before the event ends', () => {
  TestBed.configureTestingModule({
    providers: [provideJigControls({ theme: { preset: nova }, disableAnimations: true })],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const { model, completed } = fixture.componentInstance;
  const box = fixture.nativeElement.querySelector('input') as HTMLInputElement;

  box.dispatchEvent(
    new InputEvent('beforeinput', { data: '1234', inputType: 'insertText', cancelable: true })
  );
  expect(model().code).toBe('1234');

  fixture.detectChanges();
  expect(completed).toEqual(['1234']);
});
