import { describe, expect, it } from 'vitest';

import {
  extendTranslationNamespace,
  loadTranslationNamespaces,
  registerTranslationNamespace,
  translationNamespacesVersion,
} from './namespaces';

type Strings = { hello: string; nested: { a: string; b: string } };

declare module './types' {
  interface JigTranslationNamespaces {
    specA: Strings;
    specB: Strings;
    specC: Strings;
  }
}

const en: Strings = { hello: 'Hello', nested: { a: 'A', b: 'B' } };

describe('translation namespaces', () => {
  it('serves English and fills missing keys of other languages from it', async () => {
    registerTranslationNamespace('specA', {
      en: async () => en,
      de: async () => ({ hello: 'Hallo', nested: { a: 'Ä' } }),
    });
    expect((await loadTranslationNamespaces('en'))['specA']).toEqual(en);
    expect((await loadTranslationNamespaces('de-AT'))['specA']).toEqual({
      hello: 'Hallo',
      nested: { a: 'Ä', b: 'B' },
    });
    expect((await loadTranslationNamespaces('fr'))['specA']).toEqual(en);
  });

  it('lets extensions add languages and override strings', async () => {
    registerTranslationNamespace('specB', { en: async () => en });
    extendTranslationNamespace('specB', {
      en: async () => ({ hello: 'Hi' }),
      fr: async () => ({ nested: { b: 'Bé' } }),
    });
    expect((await loadTranslationNamespaces('en'))['specB']?.['hello']).toBe('Hi');
    expect((await loadTranslationNamespaces('fr'))['specB']).toEqual({
      hello: 'Hi',
      nested: { a: 'A', b: 'Bé' },
    });
  });

  it('serves nothing for a namespace that is only extended so far', async () => {
    extendTranslationNamespace('specC', { de: async () => ({ hello: 'Hallo' }) });
    expect((await loadTranslationNamespaces('de'))['specC']).toBeUndefined();
    registerTranslationNamespace('specC', { en: async () => en });
    expect((await loadTranslationNamespaces('de'))['specC']).toEqual({ ...en, hello: 'Hallo' });
  });

  it('changes its version only for new loaders', () => {
    const loaders = { en: async () => en };
    registerTranslationNamespace('specA', loaders);
    const version = translationNamespacesVersion();
    registerTranslationNamespace('specA', loaders);
    expect(translationNamespacesVersion()).toBe(version);
    extendTranslationNamespace('specA', { de: async () => ({ hello: 'Servus' }) });
    expect(translationNamespacesVersion()).toBe(version + 1);
  });
});
