import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type JigConfigInit, provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { JigDialog } from '@awdlab/jig/dialog';
import { nova } from '@awdlab/jig-themes/nova';
import { describe, expect, it } from 'vitest';

@Component({
  imports: [JigDialog],
  template: `
    <jig-dialog #plain title="Plain" [open]="false">Content</jig-dialog>
    <jig-dialog #auto title="Auto" [open]="false" fullscreen="auto">Content</jig-dialog>
    <jig-dialog #on title="On" [open]="false" fullscreen>Content</jig-dialog>
  `,
})
class Host {
  public readonly plain = viewChild.required<JigDialog<unknown, []>>('plain');
  public readonly auto = viewChild.required<JigDialog<unknown, []>>('auto');
  public readonly on = viewChild.required<JigDialog<unknown, []>>('on');
}

function render(defaults?: JigConfigInit['defaults']) {
  TestBed.configureTestingModule({
    providers: [
      provideJigControls(
        { theme: { preset: nova }, disableAnimations: true, defaults },
        withDefaultIcons()
      ),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  return fixture.componentInstance;
}

describe('dialog fullscreen default', () => {
  it('is auto without a config', () => {
    expect(render().plain().fullscreen()).toBe('auto');
  });

  it('follows the app-wide default', () => {
    expect(
      render({ dialog: { fullscreen: false } })
        .plain()
        .fullscreen()
    ).toBe(false);
  });

  it('is overridden by the input of a single dialog', () => {
    const host = render({ dialog: { fullscreen: false } });
    expect(host.auto().fullscreen()).toBe('auto');
    expect(host.on().fullscreen()).toBe(true);
  });
});
