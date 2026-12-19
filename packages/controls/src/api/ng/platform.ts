import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  computed,
  DestroyRef,
  DOCUMENT,
  inject,
  Injectable,
  PLATFORM_ID,
  type Signal,
  signal,
} from '@angular/core';

import { elementSizeSignal, type Size } from './dom';

export type DeviceType = 'mobile' | 'desktop' | 'tablet';

/** Whether the current platform is macOS. Non-browser environments report `false`. */
export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform ??
    '';
  return /mac/i.test(platform);
}

@Injectable()
export class Platform {
  private readonly _deviceType = signal<DeviceType>('desktop');
  private readonly _prefersColorScheme = signal<'light' | 'dark'>('light');
  private readonly _isCompactViewport = signal(false);
  private readonly _rendered = signal(false);

  public readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  public readonly windowSize: Signal<Size> = this.isBrowser
    ? elementSizeSignal(document.body)
    : signal({ width: 0, height: 0 });
  public readonly width = computed(() => this.windowSize().width);
  public readonly height = computed(() => this.windowSize().height);

  public readonly prefersColorScheme: Signal<'light' | 'dark'> = this._prefersColorScheme;
  /** Whether the viewport is phone-sized: narrower or shorter than 600px. Always `false` on the server. */
  public readonly isCompactViewport: Signal<boolean> = this._isCompactViewport;

  constructor() {
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => this._rendered.set(true));
    const win = doc.defaultView;
    if (!win || typeof win.matchMedia !== 'function') {
      return;
    }

    // color scheme detection (before device-type early returns)
    const colorMql = win.matchMedia('(prefers-color-scheme: dark)');
    this._prefersColorScheme.set(colorMql.matches ? 'dark' : 'light');
    const onColorChange = (e: MediaQueryListEvent) =>
      this._prefersColorScheme.set(e.matches ? 'dark' : 'light');
    colorMql.addEventListener('change', onColorChange);
    destroyRef.onDestroy(() => colorMql.removeEventListener('change', onColorChange));

    const compactMql = win.matchMedia('(width < 600px) or (height < 600px)');
    this._isCompactViewport.set(compactMql.matches);
    const onCompactChange = (e: MediaQueryListEvent) => this._isCompactViewport.set(e.matches);
    compactMql.addEventListener('change', onCompactChange);
    destroyRef.onDestroy(() => compactMql.removeEventListener('change', onCompactChange));

    // device type
    const hasMouse = win.matchMedia('(any-hover: hover)').matches;
    if (hasMouse) {
      this._deviceType.set('desktop');
      return;
    }
    const isSmallScreen =
      win.matchMedia('(max-width: 768px)').matches || win.matchMedia('(max-height: 768px)').matches;
    if (isSmallScreen) {
      this._deviceType.set('mobile');
    } else {
      this._deviceType.set('tablet');
    }
  }

  public readonly isTouchDevice = computed(() => {
    return this._deviceType() === 'mobile' || this._deviceType() === 'tablet';
  });

  /**
   * {@link isTouchDevice}, but `false` on the server and until the first render, so SSR hydration
   * matches the server's markup. Controls that swap their markup on touch devices read this.
   */
  public readonly isTouchDeviceAfterRender = computed(
    () => this._rendered() && this.isTouchDevice()
  );
}
