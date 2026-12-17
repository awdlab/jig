import {
  computed,
  DOCUMENT,
  inject,
  Injectable,
  InjectionToken,
  PendingTasks,
  type Signal,
} from '@angular/core';
import { BaseTranslateService } from '@ngneers/signal-translate';

import { availableLanguageTags, loadLanguage } from './load-language';
import { loadTranslationNamespaces, translationNamespacesVersion } from './namespaces';
import type {
  JigTranslationNamespaces,
  JigTranslations,
  SupportedLanguage,
  TranslationNamespace,
} from './types';

export type JigI18nOptions = {
  /**
   * Initial language tag. Omit it to adopt `<html lang>`, pass `null` for the
   * browser language.
   */
  readonly language?: string | null;
  /**
   * Write the active language back to `<html lang>` on every switch.
   *
   * @default true
   */
  readonly syncDocumentLang?: boolean;
};

export const JIG_I18N_OPTIONS = new InjectionToken<JigI18nOptions>('JIG_I18N_OPTIONS');

function initialLanguage(options: JigI18nOptions | null): string | null {
  if (options?.language !== undefined) {
    return options.language;
  }
  return inject(DOCUMENT).documentElement.lang || 'en';
}

@Injectable()
export class I18n extends BaseTranslateService<JigTranslations> {
  private readonly _pendingTasks = inject(PendingTasks);
  private readonly _namespaces = new Map<string, Signal<unknown>>();
  private _latestLoad?: Promise<JigTranslations>;

  protected override readonly setDocumentLangTag: boolean;

  constructor() {
    const options = inject(JIG_I18N_OPTIONS, { optional: true });
    // The live tag list, so tags registered through `customTranslations` are
    // selectable no matter when they land — otherwise the base service falls
    // back to the first built-in language.
    super(availableLanguageTags(), initialLanguage(options));
    this.setDocumentLangTag = options?.syncDocumentLang ?? true;
  }

  protected loadTranslations(lang: string): Promise<JigTranslations> {
    // Read inside the base class's language effect, so a namespace registered later reloads the strings.
    translationNamespacesVersion();
    // Tracked, so SSR waits for the locale instead of serializing raw key paths.
    const done = this._pendingTasks.add();
    const load = Promise.all([
      loadLanguage(lang as SupportedLanguage),
      loadTranslationNamespaces(lang),
    ])
      .then(([strings, namespaces]) => ({ ...namespaces, ...strings }) as JigTranslations)
      .finally(done);
    this._latestLoad = load;
    // A load that settles after a newer one hands on the newer result, so it cannot overwrite it.
    return load.then(result => (this._latestLoad === load ? result : (this._latestLoad ?? load)));
  }

  /** The strings of a namespace in the active language, or `undefined` until they have loaded. */
  public namespace<K extends TranslationNamespace>(
    namespace: K
  ): Signal<JigTranslationNamespaces[K] | undefined> {
    let strings = this._namespaces.get(namespace);
    if (!strings) {
      strings = computed(() => (this.translations() as JigTranslations | undefined)?.[namespace]);
      this._namespaces.set(namespace, strings);
    }
    return strings as Signal<JigTranslationNamespaces[K] | undefined>;
  }

  public unsafe(key: string): Signal<string> {
    return this.translations._unsafe[key] as unknown as Signal<string>;
  }
}
