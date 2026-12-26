import { isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  createComponent,
  DestroyRef,
  inject,
  type InjectionToken,
  PLATFORM_ID,
  type Provider,
  signal,
  type Type,
} from '@angular/core';

import { injectOrThrow } from './inject';

/** A queued notification: its options plus an id unique within its manager. */
export type NotificationEntry<T> = T & { id: number };

/**
 * Why a notification is gone.
 * - `timeout` — its time ran out.
 * - `dismiss` — the user closed it with the close button, Escape or a custom template's close function.
 * - `action` — the user clicked one of its actions.
 * - `hide` — the app hid it with `hide()`, or was destroyed.
 */
export type NotificationCloseReason = 'timeout' | 'dismiss' | 'action' | 'hide';

/** Handle returned when a notification is shown. */
export type NotificationRef = {
  hide: () => void;
  /** Resolves with the reason as soon as the notification is closed, before its exit animation. */
  closed: Promise<NotificationCloseReason>;
};

/** Holds a stack of notifications and mounts the host component that renders them onto the app root (`document.body` without one). */
export abstract class NotificationManager<T extends object> {
  private readonly _appRef = inject(ApplicationRef);
  private readonly _items = signal<NotificationEntry<T>[]>([]);
  private readonly _defaults: T;
  private _nextId = 0;
  private readonly _closed = new Map<number, (reason: NotificationCloseReason) => void>();

  /** The notifications currently shown, oldest first. */
  public readonly items = this._items.asReadonly();

  /**
   * @param name Manager name used in error messages.
   * @param host Component rendering {@link items}, attached to the application root.
   * @param defaults Built-in options, overridden by the user defaults and then the per-call options.
   * @param userDefaults Token holding the app-wide defaults from the `with*()` provider.
   * @param missingProvider Error message thrown when {@link userDefaults} is not provided.
   */
  protected constructor(
    name: string,
    host: Type<unknown>,
    defaults: T,
    userDefaults: InjectionToken<Partial<T>>,
    missingProvider: string
  ) {
    this._defaults = { ...defaults, ...injectOrThrow(userDefaults, name, missingProvider) };
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this._closed.forEach(resolve => resolve('hide')));
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      return;
    }
    // Deferred so the host is not created while the app's injector tree is still initializing.
    queueMicrotask(() => {
      if (destroyRef.destroyed) {
        return;
      }
      const component = createComponent(host, { environmentInjector: this._appRef.injector });
      this._appRef.attachView(component.hostView);
      destroyRef.onDestroy(() => component.destroy());
      // Unit tests bootstrap no application, so there is no root element.
      const parent: HTMLElement =
        this._appRef.components[0]?.location.nativeElement ?? document.body;
      parent.appendChild(component.location.nativeElement as HTMLElement);
    });
  }

  /** Shows a notification and returns a handle to it. */
  public add(options: T): NotificationRef {
    const id = this._nextId++;
    const closed = new Promise<NotificationCloseReason>(resolve => this._closed.set(id, resolve));
    this._items.update(items => [...items, { ...this._defaults, ...options, id }]);
    return { hide: () => this.remove(id, 'hide'), closed };
  }

  /** Removes the notification with the given id and reports the reason to its handle. */
  public remove(id: number, reason: NotificationCloseReason): void {
    this._closed.get(id)?.(reason);
    this._closed.delete(id);
    this._items.update(items => items.filter(item => item.id !== id));
  }
}

/** Shows notifications through a {@link NotificationManager}. */
export abstract class NotificationCreator<T extends object> {
  private readonly _manager: NotificationManager<T>;

  constructor(manager: NotificationManager<T>) {
    this._manager = manager;
  }

  /** Shows a notification and returns a handle to hide it again or to learn when it is gone. */
  public show(options: T): NotificationRef {
    return this._manager.add(options);
  }
}

/** Providers for a notification manager and the token holding its app-wide defaults. */
export function provideNotifications<T>(
  manager: Type<unknown>,
  userDefaults: InjectionToken<T>,
  defaultOptions: T | undefined
): Provider[] {
  return [manager, { provide: userDefaults, useValue: defaultOptions || {} }];
}
