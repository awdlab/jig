import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig-themes/nova';
import { beforeEach, describe, expect, it } from 'vitest';

import { JigInput } from './input';

@Component({
  imports: [FormField, JigInput],
  template: `
    <input jigInput [formField]="f.title" (input)="seen.push(f.title().value())" />
    <textarea jigInput [formField]="f.text"></textarea>
  `,
})
class FormHost {
  public readonly model = signal({ title: '', text: '' });
  public readonly f = form(this.model);
  public readonly seen: string[] = [];
}

@Component({
  imports: [JigInput],
  template: `<input jigInput [value]="text()" (valueChange)="changed($event)" />`,
})
class ValueHost {
  public readonly text = signal<string | null>('');
  public readonly emitted: (string | null)[] = [];

  public changed(value: string | null) {
    this.emitted.push(value);
    this.text.set(value);
  }
}

@Component({
  imports: [ReactiveFormsModule, JigInput],
  template: `<input jigInput [formControl]="control" />`,
})
class ReactiveFormsFirstHost {
  public readonly control = new FormControl('');
}

@Component({
  imports: [JigInput, ReactiveFormsModule],
  template: `<input jigInput [formControl]="control" />`,
})
class ReactiveInputFirstHost {
  public readonly control = new FormControl('');
}

function type(el: HTMLInputElement | HTMLTextAreaElement, text: string) {
  el.value = text;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function query<T extends HTMLElement>(fixture: ComponentFixture<unknown>, selector: string): T {
  return fixture.nativeElement.querySelector(selector) as T;
}

describe('jigInput value timing', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideJigControls({ theme: { preset: nova }, disableAnimations: true })],
    });
  });

  it('writes typed text to a signal-forms field before the input event ends', () => {
    const fixture = TestBed.createComponent(FormHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;

    type(query<HTMLInputElement>(fixture, 'input'), 'CR2025');
    expect(host.model().title).toBe('CR2025');
    expect(host.seen).toEqual(['CR2025']);

    type(query<HTMLTextAreaElement>(fixture, 'textarea'), 'two\nlines');
    expect(host.f().value()).toEqual({ title: 'CR2025', text: 'two\nlines' });
  });

  it('takes a value that only a change event reports', () => {
    const fixture = TestBed.createComponent(ValueHost);
    fixture.detectChanges();
    const el = query<HTMLInputElement>(fixture, 'input');

    el.value = 'filled';
    el.dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.emitted).toEqual(['filled']);
  });

  it('keeps a value set after typing when the change event follows in the same frame', () => {
    const fixture = TestBed.createComponent(FormHost);
    fixture.detectChanges();
    const el = query<HTMLInputElement>(fixture, 'input');

    type(el, 'hello');
    fixture.componentInstance.model.update(m => ({ ...m, title: '' }));
    el.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(fixture.componentInstance.model().title).toBe('');
    expect(el.value).toBe('');
  });

  it.each([ReactiveFormsFirstHost, ReactiveInputFirstHost])(
    'keeps a reactive control reset in the same frame as the typing (%o)',
    host => {
      const fixture = TestBed.createComponent<ReactiveFormsFirstHost>(host);
      fixture.detectChanges();
      const { control } = fixture.componentInstance;
      const el = query<HTMLInputElement>(fixture, 'input');

      type(el, 'hello');
      expect(control.value).toBe('hello');
      control.setValue('');
      fixture.detectChanges();
      expect(el.value).toBe('');
      expect(control.value).toBe('');

      type(el, 'again');
      fixture.detectChanges();
      expect(el.value).toBe('again');
    }
  );
});
