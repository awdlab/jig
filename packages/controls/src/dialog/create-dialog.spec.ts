import { Component, inject, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { nova } from '@awdlab/jig-themes/nova';
import { afterEach, expect, it, vi } from 'vitest';

import { createDialog } from './create-dialog';

@Component({ selector: 'jig-test-opener', template: '<button type="button">Open</button>' })
class Opener {
  public readonly injector = inject(Injector);
}

afterEach(() => TestBed.resetTestingModule());

it('applies the question options and returns the focus on close()', async () => {
  TestBed.configureTestingModule({
    providers: [provideJigControls({ theme: { preset: nova } }, withDefaultIcons())],
  });
  const fixture = TestBed.createComponent(Opener);
  document.body.append(fixture.nativeElement);
  const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
  button.focus();

  const handle = createDialog(fixture.componentInstance.injector, {
    title: 'Discard changes?',
    content: 'What you entered is not saved.',
    modal: true,
    role: 'alertdialog',
    describedBy: 'lost',
    footerButtons: [
      { label: 'Discard', value: true },
      { label: 'Keep editing', value: false, autofocus: true },
    ],
  });
  await vi.waitFor(() => expect(document.activeElement?.textContent).toContain('Keep editing'));
  const dialog = document.querySelector('dialog')!;
  expect(dialog.getAttribute('role')).toBe('alertdialog');
  expect(dialog.getAttribute('aria-describedby')).toBe('lost');

  handle.close();
  expect(document.querySelector('dialog')).toBeNull();
  await vi.waitFor(() => expect(document.activeElement).toBe(button));
});
