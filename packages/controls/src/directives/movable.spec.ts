import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { JigDialog } from '@awdlab/jig/dialog';
import { JigInput } from '@awdlab/jig/input';
import { JigInputField } from '@awdlab/jig/input-field';
import { nova } from '@awdlab/jig-themes/nova';
import { beforeEach, describe, expect, it } from 'vitest';

import { JigMovable } from './movable';

@Component({
  imports: [JigInput, JigInputField, JigMovable],
  template: `<jig-input-field><input jigInput jigMovable /></jig-input-field>`,
})
class FieldHost {
  public readonly field = viewChild.required(JigInputField);
}

@Component({
  imports: [JigDialog],
  template: `<jig-dialog title="Plain" [open]="true" unstyled />`,
})
class UnstyledDialogHost {}

@Component({
  imports: [JigMovable],
  template: `
    <div [jigMovable]="enabled()" [jigMovableDragHandle]="handle" [unstyled]="unstyled()">
      <header #handle class="own"></header>
    </div>
  `,
})
class HandleHost {
  public readonly enabled = signal(true);
  public readonly unstyled = signal(true);
}

describe('JigMovable', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideJigControls(
          { theme: { preset: nova }, disableAnimations: true },
          withDefaultIcons()
        ),
      ],
    });
  });

  it('leaves the control on the same element visible to its input field', async () => {
    const fixture = TestBed.createComponent(FieldHost);
    await fixture.whenStable();
    expect(fixture.componentInstance.field().control()).toBeInstanceOf(JigInput);
  });

  it('does not break an unstyled dialog', async () => {
    const fixture = TestBed.createComponent(UnstyledDialogHost);
    await fixture.whenStable();
    const dialog = fixture.nativeElement.querySelector('dialog') as HTMLDialogElement;
    const header = dialog.querySelector('header') as HTMLElement;
    expect(dialog.classList).toContain('jig-unstyled');
    expect(header.classList).toContain('jig-unstyled');
  });

  it('keeps the drag handle classes in step with unstyled and enabled', async () => {
    const fixture = TestBed.createComponent(HandleHost);
    const { enabled, unstyled } = fixture.componentInstance;
    const handle = fixture.nativeElement.querySelector('header') as HTMLElement;
    await fixture.whenStable();
    expect(handle.className).toBe('own jig-movable-drag-handle-grab jig-unstyled');

    unstyled.set(false);
    await fixture.whenStable();
    expect(handle.className).toBe('own jig-movable-drag-handle-grab');

    enabled.set(false);
    await fixture.whenStable();
    expect(handle.className).toBe('own');
  });
});
