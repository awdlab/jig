import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { JigEditor } from '@awdlab/jig/editor';
import { JigInput } from '@awdlab/jig/input';
import { JigInputField } from '@awdlab/jig/input-field';
import { nova } from '@awdlab/jig-themes/nova';
import { novaEditor } from '@awdlab/jig-themes/nova/editor';
import { beforeEach, describe, expect, it } from 'vitest';

import { JigTooltip } from './tooltip';

@Component({
  imports: [JigEditor],
  template: `<jig-editor [tools]="['bold', 'italic']" [pt]="pt" />`,
})
class EditorHost {
  public readonly pt = { tool: { root: { $classes: 'my-tool' } } };
}

@Component({
  imports: [JigInput, JigInputField, JigTooltip],
  template: `<jig-input-field><input jigInput jigTooltip="Hint" /></jig-input-field>`,
})
class FieldHost {
  public readonly field = viewChild.required(JigInputField);
}

describe('JigTooltip next to a control on the same element', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideJigControls({
          theme: { preset: nova.with(novaEditor) },
          disableAnimations: true,
        }),
      ],
    });
  });

  it('leaves the forwarded pt slice to the control', async () => {
    const fixture = TestBed.createComponent(EditorHost);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('button.my-tool')).toHaveLength(2);
  });

  it('leaves the field control visible to its input field', async () => {
    const fixture = TestBed.createComponent(FieldHost);
    await fixture.whenStable();
    expect(fixture.componentInstance.field().control()).toBeInstanceOf(JigInput);
  });
});
