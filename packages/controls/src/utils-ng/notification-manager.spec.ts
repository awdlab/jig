import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { injectSnackbarCreator, withSnackbars } from '@awdlab/jig/snackbar';
import { injectToastCreator, withToasts } from '@awdlab/jig/toast';
import { nova } from '@awdlab/jig-themes/nova';
import { afterEach, describe, expect, it, vi } from 'vitest';

@Component({ selector: 'jig-test-notifications', template: '' })
class NotificationsHost {
  public readonly snackbars = injectSnackbarCreator();
  public readonly toasts = injectToastCreator();
}

const hosts = () => document.querySelectorAll('jig-snackbar-host, jig-toast-host');

describe('NotificationManager without a bootstrapped application', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('shows notifications and removes the hosts with the injector', async () => {
    TestBed.configureTestingModule({
      providers: [provideJigControls({ theme: { preset: nova } }, withSnackbars(), withToasts())],
    });
    const fixture = TestBed.createComponent(NotificationsHost);
    expect(TestBed.inject(ApplicationRef).components).toHaveLength(0);

    fixture.componentInstance.snackbars.show({ content: 'Saved', autoHide: false });
    fixture.componentInstance.toasts.show({ content: 'Sent', autoHide: false });
    await vi.waitFor(() => {
      expect(document.querySelector('jig-snackbar')?.textContent ?? '').toContain('Saved');
      expect(document.querySelector('jig-toast')?.textContent ?? '').toContain('Sent');
    });
    expect(hosts()).toHaveLength(2);

    TestBed.resetTestingModule();
    expect(hosts()).toHaveLength(0);
  });

  it('tells why a notification is gone', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideJigControls(
          { theme: { preset: nova } },
          withDefaultIcons(),
          withSnackbars(),
          withToasts()
        ),
      ],
    });
    const { snackbars, toasts } = TestBed.createComponent(NotificationsHost).componentInstance;
    const click = async (selector: string) =>
      (
        await vi.waitFor(() => {
          const button = document.querySelector<HTMLElement>(selector);
          expect(button).not.toBeNull();
          return button!;
        })
      ).click();

    const undo = snackbars.show({ autoHide: false, actions: [{ label: 'Undo', value: 'undo' }] });
    await click('jig-snackbar jig-action-button button');
    await expect(undo.closed).resolves.toBe('action');

    const closable = toasts.show({ autoHide: false, closable: true });
    await click('jig-toast button');
    await expect(closable.closed).resolves.toBe('dismiss');

    await expect(snackbars.show({ autoHide: 10 }).closed).resolves.toBe('timeout');
    await expect(toasts.show({ autoHide: 10 }).closed).resolves.toBe('timeout');

    const hidden = snackbars.show({ autoHide: false });
    hidden.hide();
    await expect(hidden.closed).resolves.toBe('hide');

    const open = snackbars.show({ autoHide: false });
    TestBed.resetTestingModule();
    await expect(open.closed).resolves.toBe('hide');
  });
});
