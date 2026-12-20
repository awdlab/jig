import {
  CSP_NONCE,
  DOCUMENT,
  inject,
  Injectable,
  Injector,
  type OnDestroy,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { Logger } from '@awdlab/jig/utils';
import {
  applyGlobalStyles,
  applyTheme,
  type ControlName,
  type ControlTemplate,
  getClassName,
  type Theme,
  type ThemeClasses,
  type ThemeTemplate,
} from '@awdlab/jig-themes';
import { globalStyles } from '@awdlab/jig-themes/base/global';
import { skip } from 'rxjs';

import { JIG_CONFIG, type JigConfig } from './config';

/** Elements opted out of the default reduced-motion collapse by a motion tier marker. */
const MOTION_TIER_SELECTORS =
  "[data-jig-motion='exact'], [data-jig-motion='exact'] *, " +
  "[data-jig-motion='loop'], [data-jig-motion='loop'] *, " +
  "[data-jig-motion='cosmetic'], [data-jig-motion='cosmetic'] *";

/** Loop speed for `data-jig-motion="loop"` under reduced motion — slow enough to read as motion-light, fast enough to still look like it's running. */
const REDUCED_MOTION_LOOP_DURATION = '6s';

export type AppliedThemeClassCfg<T extends ControlName> =
  | keyof ThemeClasses<ThemeTemplate[T]>
  | Partial<Record<keyof ThemeClasses<ThemeTemplate[T]>, boolean | (() => boolean)>>;

export type ControlTemplateInfo<T extends ControlTemplate<string, string[]>> = {
  scope: string;
  class: (className: T['classNames'][number]) => string;
  classes: (classes: {
    [K in T['classNames'][number]]?: boolean;
  }) => string;
};

export function themeTemplateToTemplateInfo<T extends ControlTemplate<string, string[]>>(
  config: JigConfig,
  template: T,
  options?: { unstyled?: () => boolean }
): ControlTemplateInfo<T> {
  return {
    scope: template.scope,
    class: (className: T['classNames'][number]) =>
      getClassName(config.theme.namePrefix, template.scope, className, options?.unstyled?.()),
    classes: (classes: {
      [K in T['classNames'][number]]?: boolean;
    }): string => {
      let result = '';
      for (const className in classes) {
        if ((classes as Record<string, boolean | undefined>)[className]) {
          if (result) result += ' ';
          result += getClassName(
            config.theme.namePrefix,
            template.scope,
            className,
            options?.unstyled?.()
          );
        }
      }
      return result;
    },
  };
}

export function injectThemeTemplate<T extends ControlTemplate<string, string[]>>(
  template: T,
  options?: { injector?: Injector; unstyled?: () => boolean }
): ControlTemplateInfo<T> {
  const config = options?.injector?.get(JIG_CONFIG) ?? inject(JIG_CONFIG);
  const themeService = options?.injector?.get(ThemeService) ?? inject(ThemeService);
  themeService.loadScope(template.scope);
  return themeTemplateToTemplateInfo(config, template, { unstyled: options?.unstyled });
}

export function injectTheme<T extends ControlName>(
  controlName: T,
  options?: { injector?: Injector }
): ControlTemplate<T, string[]> {
  const themeService = options?.injector?.get(ThemeService) ?? inject(ThemeService);
  const theme = themeService.activeTheme();
  if (!theme) {
    throw new Error(
      `No active theme is set. Cannot inject theme for control "${controlName}". Please provide a theme in the configuration or set lazyLoaded to true if you plan to load themes dynamically.`
    );
  }
  const template = theme.parts.find(part => part.scope === controlName)?.controlTemplate as
    | ControlTemplate<T, string[]>
    | undefined;
  if (!template) {
    throw new Error(
      `The active theme "${theme.name}" does not contain a template for control "${controlName}".`
    );
  }
  return template;
}

export function getAppliedClasses<T extends ControlName>(
  klass: AppliedThemeClassCfg<T>,
  themeTemplateInfo: Omit<ControlTemplateInfo<ControlTemplate<T, string[]>>, 'class' | 'classes'>
): Array<{ class: string; name: string }> {
  function suffixes() {
    if (typeof klass === 'string') {
      return [klass];
    } else if (typeof klass === 'object' && klass !== null) {
      return Object.entries(klass)
        .filter(([_, value]) => (typeof value === 'function' ? value() : value))
        .map(([key, _]) => key);
    }
    return [];
  }
  const classes = suffixes().map(suffix => ({
    class: (themeTemplateInfo as ControlTemplateInfo<ControlTemplate<T, string[]>>).class(suffix),
    name: suffix,
  }));
  return classes;
}

@Injectable()
export class ThemeService implements OnDestroy {
  private readonly _config = inject(JIG_CONFIG);
  private readonly _loadedScopes = new Set<string>();
  private readonly _document = inject(DOCUMENT);
  /** Angular resolves this from a `CSP_NONCE` provider, else from `ngCspNonce` on the app root. */
  private readonly _nonce = inject(CSP_NONCE);

  public readonly activeTheme = signal(this._config.theme?.preset);

  constructor() {
    if (!this._config.theme?.preset && !this._config.theme?.lazyLoaded) {
      console.warn(
        'No active theme found. Please provide a theme in the configuration or set lazyLoaded to true if you plan to load themes dynamically.'
      );
    }

    if (this._config.disableAnimations) {
      // we set the durations instead of setting animation/transition to none,
      // so that the animation starts/ends are still applied & the events are still fired
      this.upsertMotionStyle(
        'no-animations',
        `.jig-control, .jig-control * {
          animation-duration: 0s !important;
          transition-duration: 0s !important;
        }`
      );
      Logger.debug('Animations have been disabled via configuration.');
    }

    if (this._config.respectReducedMotion) {
      // Near-zero animations keep animationend firing, transitions drop to 0s, and tiered elements are excluded via `:where()`.
      const untiered = `:not(:where(${MOTION_TIER_SELECTORS}))`;
      // Injected after the disableAnimations sheet above, so at equal specificity this sheet wins for tiered elements.
      this.upsertMotionStyle(
        'reduced-motion',
        `@media (prefers-reduced-motion: reduce) {
          .jig-control${untiered}, .jig-control *${untiered} {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0s !important;
          }
          [data-jig-motion='loop'], [data-jig-motion='loop'] * {
            animation-duration: ${REDUCED_MOTION_LOOP_DURATION} !important;
            animation-iteration-count: infinite !important;
          }
          [data-jig-motion='cosmetic'], [data-jig-motion='cosmetic'] * {
            animation-name: none !important;
          }
        }`
      );
    }

    toObservable(this.activeTheme)
      .pipe(takeUntilDestroyed(), skip(1))
      .subscribe(this.onThemeChange.bind(this));

    const theme = untracked(this.activeTheme);
    if (theme) this.loadTokenScopes(theme);
  }

  /** Loads the parts without a control template (color, size, font …), so app CSS can use their tokens on any page. */
  private loadTokenScopes(theme: Theme): void {
    const scopes = new Set<string>();
    for (const part of theme.parts) {
      if (!part.controlTemplate && part.scope !== globalStyles.scope) scopes.add(part.scope);
    }
    const missing = [...scopes].filter(scope => !this._loadedScopes.has(scope));
    if (!missing.length) return;
    missing.forEach(scope => this._loadedScopes.add(scope));
    this.applyTheme(theme, missing);
  }

  /** Adds a motion stylesheet once — hydration re-runs this over server-rendered markup. */
  private upsertMotionStyle(kind: string, css: string): void {
    if (this._document.head.querySelector(`style[jig-style="${kind}"]`)) {
      return;
    }
    const style = this._document.createElement('style');
    style.setAttribute('jig-style', kind);
    if (this._nonce) style.setAttribute('nonce', this._nonce);
    style.textContent = css;
    this._document.head.appendChild(style);
  }

  public loadScope(scope: string): void {
    if (this._loadedScopes.has(scope)) {
      Logger.debug(`Theme scope "${scope}" is already loaded.`);
      return;
    }

    const activeTheme = untracked(() => this.activeTheme());
    if (!activeTheme) {
      Logger.debug(
        `No active theme set. Cannot load theme scope "${scope}". Scope will be loaded when the theme is set.`
      );
      return;
    } else {
      Logger.debug(`Loading theme scope "${scope}" for active theme "${activeTheme.name}".`);
      this.applyTheme(activeTheme, [scope]);
    }

    this._loadedScopes.add(scope);
  }

  public ngOnDestroy(): void {
    Logger.debug('ThemeService is being destroyed. Unloading all theme scopes...');
    this.unloadAllScopes();
    this._loadedScopes.clear();
  }

  private onThemeChange(newTheme: Theme | null): void {
    if (!newTheme) {
      Logger.warn('The active theme has been set to null.');
      this.unloadAllScopes();
      return;
    }

    Logger.debug(`Active theme changed to "${newTheme.name}". Reloading scopes...`);
    this.unloadAllScopes();
    this._loadedScopes.forEach(scope => {
      Logger.debug(`Reloading theme scope "${scope}" for active theme "${newTheme.name}".`);
      this.applyTheme(newTheme, [scope]);
    });
    this.loadTokenScopes(newTheme);
  }

  private unloadAllScopes(): void {
    this._document.head.querySelectorAll('style[jig-style][data-theme-scope]').forEach(el => {
      el.remove();
    });
  }

  private applyTheme(theme: Theme, scopes: string[]): void {
    // A theme may ship its own global part (e.g. base typography); fall back to the base one.
    const global = theme.parts.find(part => part.scope === globalStyles.scope) ?? globalStyles;
    // A themed global part is applied through the theme too, so its dependencies (font sizes,
    // colors) are resolved — applyGlobalStyles alone only emits the part's own variables.
    const themeScopes = global === globalStyles ? scopes : [...scopes, global.scope];
    applyTheme(theme, themeScopes, {
      document: this._document,
      layer: this._config.theme.cssLayer ?? undefined,
      styleScope: this._config.theme.styleScope ?? undefined,
      namePrefix: this._config.theme.namePrefix,
      nonce: this._nonce ?? undefined,
    });
    applyGlobalStyles(global, {
      document: this._document,
      layer: this._config.theme.cssLayer ?? undefined,
      styleScope: this._config.theme.styleScope ?? undefined,
      namePrefix: this._config.theme.namePrefix,
      nonce: this._nonce ?? undefined,
    });
  }
}
