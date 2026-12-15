import type { Prettify } from '@awdlab/jig/utils';

import type { en as En } from './translations/en';

export const supportedLanguages = ['en', 'de'] as const;

export type SupportedLanguage = (typeof supportedLanguages)[number];

export type Translations = typeof En;

/**
 * Translations other packages add under their own base key. Augment it so `I18n.translations`
 * and {@link I18n.namespace} know the namespace's strings.
 *
 * @example
 * declare module '@awdlab/jig/i18n' {
 *   interface JigTranslationNamespaces {
 *     scheduler: SchedulerTranslations;
 *   }
 * }
 */
export interface JigTranslationNamespaces {}

/** The base keys registered through {@link JigTranslationNamespaces}. */
export type TranslationNamespace = keyof JigTranslationNamespaces;

/** The built-in strings plus every namespace, as `I18n` serves them. */
export type JigTranslations = Prettify<Translations & JigTranslationNamespaces>;
