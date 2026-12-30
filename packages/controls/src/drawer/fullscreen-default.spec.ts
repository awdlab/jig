import { Component, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type JigConfigInit, provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { JigDrawer } from '@awdlab/jig/drawer';
import { nova } from '@awdlab/jig-themes/nova';
import { describe, expect, it } from 'vitest';

@Component({
  imports: [JigDrawer],
  template: `
    <jig-drawer #plain header="Plain" [open]="false">Content</jig-drawer>
    <jig-drawer #auto header="Auto" [open]="false" fullscreen="auto">Content</jig-drawer>
    <jig-drawer #on header="On" [open]="false" fullscreen>Content</jig-drawer>
  `,
})
class Host {
  public readonly plain = viewChild.required<JigDrawer>('plain');
  public readonly auto = viewChild.required<JigDrawer>('auto');
  public readonly on = viewChild.required<JigDrawer>('on');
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

describe('drawer fullscreen default', () => {
  it('is auto without a config', () => {
    expect(render().plain().fullscreen()).toBe('auto');
  });

  it('follows the app-wide default', () => {
    expect(
      render({ drawer: { fullscreen: false } })
        .plain()
        .fullscreen()
    ).toBe(false);
  });

  it('is overridden by the input of a single drawer', () => {
    const host = render({ drawer: { fullscreen: false } });
    expect(host.auto().fullscreen()).toBe('auto');
    expect(host.on().fullscreen()).toBe(true);
  });
});
