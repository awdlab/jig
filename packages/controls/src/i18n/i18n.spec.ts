import { TestBed } from '@angular/core/testing';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { afterEach, describe, expect, it } from 'vitest';

import { I18n } from './i18n';
import { registerTranslationNamespace } from './namespaces';

declare module './types' {
  interface JigTranslationNamespaces {
    specI18n: { greeting: string };
    specRaceFirst: { name: string };
    specRaceLate: { name: string };
  }
}

function setup(config?: Parameters<typeof provideJigControls>[0]): I18n {
  TestBed.configureTestingModule({ providers: [provideJigControls(config)] });
  return TestBed.inject(I18n);
}

describe('I18n', () => {
  afterEach(() => {
    document.documentElement.lang = 'en';
  });

  it('adopts the document language', () => {
    document.documentElement.lang = 'de';
    expect(setup().language()).toBe('de');
  });

  it('falls back to en without a document language', () => {
    document.documentElement.lang = '';
    expect(setup().language()).toBe('en');
  });

  it('prefers an explicit language', () => {
    document.documentElement.lang = 'de';
    expect(setup({ language: 'en' }).language()).toBe('en');
  });

  it('keeps the document language in sync', () => {
    document.documentElement.lang = 'de';
    setup().setLanguage('en');
    TestBed.tick();
    expect(document.documentElement.lang).toBe('en');
  });

  it('leaves the document language alone when the sync is off', () => {
    document.documentElement.lang = 'de';
    setup({ syncDocumentLang: false }).setLanguage('en');
    TestBed.tick();
    expect(document.documentElement.lang).toBe('de');
  });

  it('does not change the document language on startup', () => {
    document.documentElement.lang = 'de';
    setup();
    TestBed.tick();
    expect(document.documentElement.lang).toBe('de');
  });

  it('serves namespaces under their base key, also when registered later', async () => {
    document.documentElement.lang = 'de';
    const i18n = setup();
    TestBed.tick();
    registerTranslationNamespace('specI18n', {
      en: async () => ({ greeting: 'Hello' }),
      de: async () => ({ greeting: 'Hallo' }),
    });
    TestBed.tick();
    await expect.poll(() => i18n.namespace('specI18n')()?.greeting).toBe('Hallo');
    expect(i18n.translations.specI18n_greeting()).toBe('Hallo');
    expect(i18n.translations.calendar_today()).toBe('Heute');
  });

  it('keeps a namespace registered while an earlier, slower load is still running', async () => {
    document.documentElement.lang = 'de';
    let release!: () => void;
    const gate = new Promise<void>(resolve => (release = resolve));
    let calls = 0;
    registerTranslationNamespace('specRaceFirst', {
      en: async () => ({ name: 'first' }),
      de: async () => {
        // Only the first load is held back.
        if (calls++ === 0) await gate;
        return { name: 'erste' };
      },
    });
    const i18n = setup();
    TestBed.tick();

    registerTranslationNamespace('specRaceLate', {
      en: async () => ({ name: 'late' }),
      de: async () => ({ name: 'spaet' }),
    });
    TestBed.tick();
    await expect.poll(() => i18n.namespace('specRaceLate')()?.name).toBe('spaet');

    release();
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(i18n.namespace('specRaceLate')()?.name).toBe('spaet');
    expect(i18n.namespace('specRaceFirst')()?.name).toBe('erste');
  });

  it('shows the new language when the language changes during a slower load', async () => {
    document.documentElement.lang = 'de';
    let release!: () => void;
    const gate = new Promise<void>(resolve => (release = resolve));
    let calls = 0;
    registerTranslationNamespace('specRaceFirst', {
      en: async () => ({ name: 'first' }),
      de: async () => {
        if (calls++ === 0) await gate;
        return { name: 'erste' };
      },
    });
    const i18n = setup();
    TestBed.tick();

    i18n.setLanguage('en');
    TestBed.tick();
    await expect.poll(() => i18n.namespace('specRaceFirst')()?.name).toBe('first');

    release();
    await new Promise(resolve => setTimeout(resolve, 20));
    expect(i18n.language()).toBe('en');
    expect(i18n.namespace('specRaceFirst')()?.name).toBe('first');
  });
});
