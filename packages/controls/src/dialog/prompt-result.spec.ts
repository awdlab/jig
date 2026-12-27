import { Component, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { nova } from '@awdlab/jig-themes/nova';
import { afterEach, expect, it, vi } from 'vitest';

import { JigDialog } from './dialog';
import { PromptDialogBase } from './prompt-dialog-base';

@Component({ selector: 'jig-test-name-prompt', template: 'Name?' })
class NamePrompt extends PromptDialogBase<string, 'ok'> {
  protected override onDialogButtonClicked() {
    this.fulfilPrompt('Ada');
  }
}

afterEach(() => TestBed.resetTestingModule());

async function openDialog(content: string | Type<unknown>) {
  TestBed.configureTestingModule({
    providers: [
      provideJigControls({ theme: { preset: nova }, disableAnimations: true }, withDefaultIcons()),
    ],
  });
  const fixture = TestBed.createComponent(JigDialog);
  document.body.append(fixture.nativeElement);
  fixture.componentRef.setInput('content', content);
  fixture.componentRef.setInput('footerButtons', [{ label: 'OK', value: 'ok' }]);
  const results: unknown[] = [];
  const closed = vi.fn();
  fixture.componentInstance.promptResult.subscribe(result => results.push(result));
  fixture.componentInstance.closed.subscribe(closed);
  fixture.componentInstance.show();
  await fixture.whenStable();
  return { fixture, results, closed };
}

it('emits nothing when a dialog that is not a prompt closes', async () => {
  const { fixture, results, closed } = await openDialog('Text');
  fixture.componentInstance.hide();
  await vi.waitFor(() => expect(closed).toHaveBeenCalled());
  expect(results).toEqual([]);
});

it('emits null once when a prompt is cancelled', async () => {
  const { fixture, results, closed } = await openDialog(NamePrompt);
  fixture.componentInstance.hide();
  await vi.waitFor(() => expect(closed).toHaveBeenCalled());
  expect(results).toEqual([{ value: null, button: null }]);
});

it('emits only the value when a prompt resolves', async () => {
  const { fixture, results, closed } = await openDialog(NamePrompt);
  const buttons = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
  buttons.find(button => button.textContent?.trim() === 'OK')!.click();
  await vi.waitFor(() => expect(closed).toHaveBeenCalled());
  expect(results).toEqual([{ value: 'Ada', button: 'ok' }]);
});
