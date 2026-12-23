import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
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
});
