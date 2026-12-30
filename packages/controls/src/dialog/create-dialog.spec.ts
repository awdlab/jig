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

it('asks beforeClose, and ignores an answer that comes after close()', async () => {
  TestBed.configureTestingModule({
    providers: [provideJigControls({ theme: { preset: nova } }, withDefaultIcons())],
  });
  const fixture = TestBed.createComponent(Opener);
  document.body.append(fixture.nativeElement);
  const answer = Promise.withResolvers<boolean>();
  const beforeClose = vi.fn<() => boolean | Promise<boolean>>(() => false);

  const handle = createDialog(fixture.componentInstance.injector, {
    title: 'Edit entry',
    modal: true,
    beforeClose,
  });
  const dialog = await vi.waitFor(() => {
    const element = document.querySelector<HTMLDialogElement>('dialog[open]');
    expect(element).not.toBeNull();
    return element!;
  });
  const closeButton = dialog.querySelector('button')!;

  closeButton.click();
  await Promise.resolve();
  expect(beforeClose).toHaveBeenCalledTimes(1);
  expect(dialog.open).toBe(true);

  beforeClose.mockReturnValue(answer.promise);
  closeButton.click();
  expect(beforeClose).toHaveBeenCalledTimes(2);
  handle.close();
  // An emit from the destroyed dialog would reject here and fail the run.
  answer.resolve(true);
  await answer.promise;
  expect(document.querySelector('dialog')).toBeNull();
});
