import { signal } from '@angular/core';
import { deepMerge, isObject, type DeepPartial } from '@awdlab/jig/utils';

import type { JigTranslationNamespaces, TranslationNamespace } from './types';

/** Loaders of one namespace by language tag; each resolves to all or some of its strings. */
export type TranslationNamespaceLoaders<K extends TranslationNamespace> = Record<
  string,
  () => Promise<DeepPartial<JigTranslationNamespaces[K]>>
>;

type Layers = {
  base: Record<string, () => Promise<unknown>> | null;
  extensions: Record<string, () => Promise<unknown>>[];
};

const namespaces = new Map<string, Layers>();
const version = signal(0);

function layers(namespace: string): Layers {
  let entry = namespaces.get(namespace);
  if (!entry) {
    entry = { base: null, extensions: [] };
    namespaces.set(namespace, entry);
  }
  return entry;
}

/**
 * Registers the strings a package ships under its base key. `en` is the fallback for every key
 * and language; registering the same loaders again does nothing.
 *
 * @example registerTranslationNamespace('scheduler', { en: () => import('./i18n/en').then(m => m.en) })
 */
export function registerTranslationNamespace<K extends TranslationNamespace>(
  namespace: K,
  languages: { en: () => Promise<JigTranslationNamespaces[K]> } & TranslationNamespaceLoaders<K>
): void {
  const entry = layers(namespace);
  if (entry.base === languages) return;
  entry.base = languages;
  version.update(v => v + 1);
}

/**
 * Adds languages to a namespace or overrides some of its strings; later extensions win. Missing
 * keys fall back to the language's registered strings, then to English.
 *
 * @example extendTranslationNamespace('planner', { fr: () => import('./i18n/planner-fr').then(m => m.fr) })
 */
export function extendTranslationNamespace<K extends TranslationNamespace>(
  namespace: K,
  languages: TranslationNamespaceLoaders<K>
): void {
  const entry = layers(namespace);
  if (entry.extensions.includes(languages)) return;
  entry.extensions.push(languages);
  version.update(v => v + 1);
}

/** Changes whenever a namespace is registered or extended; read it to reload the strings. */
export function translationNamespacesVersion(): number {
  return version();
}

/** Every namespace's strings for a language: English first, then the base language, then the tag. */
export async function loadTranslationNamespaces(
  language: string
): Promise<Record<string, Record<string, unknown>>> {
  const tags = [...new Set(['en', language.split('-')[0] ?? language, language])];
  const result: Record<string, Record<string, unknown>> = {};
  await Promise.all(
    [...namespaces].map(async ([namespace, { base, extensions }]) => {
      const sources = [base, ...extensions].filter(source => !!source);
      const loaded = await Promise.all(
        tags.flatMap(tag => sources.map(source => source[tag]?.() ?? Promise.resolve(undefined)))
      );
      result[namespace] = loaded.reduce<Record<string, unknown>>(
        (merged, strings) => (isObject(strings) ? deepMerge(merged, strings) : merged),
        {}
      );
    })
  );
  return result;
}
