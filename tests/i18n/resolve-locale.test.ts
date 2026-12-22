import { describe, expect, it } from 'vitest';
import { matchLocale, resolveRequestLocale } from '@/lib/i18n/resolve-locale';

// edukt offers only Spanish (es-MX) and English (en-US); the other locales
// keep their translations but are never selected.
describe('matchLocale', () => {
  it('matches enabled tags exactly, ignoring case', () => {
    expect(matchLocale('es-MX')).toBe('es-MX');
    expect(matchLocale('EN-us')).toBe('en-US');
  });

  it('maps other regions and bare languages to the enabled locale of that language', () => {
    expect(matchLocale('en-GB')).toBe('en-US');
    expect(matchLocale('es')).toBe('es-MX');
    expect(matchLocale('es-ES')).toBe('es-MX');
  });

  it('matches nothing for hidden, unsupported or empty tags', () => {
    expect(matchLocale('zh-TW')).toBeUndefined();
    expect(matchLocale('pt-PT')).toBeUndefined();
    expect(matchLocale('xx-YY')).toBeUndefined();
    expect(matchLocale('e')).toBeUndefined();
    expect(matchLocale(' ')).toBeUndefined();
    expect(matchLocale(null)).toBeUndefined();
  });
});

describe('resolveRequestLocale', () => {
  it('prefers the locale cookie over Accept-Language', () => {
    expect(resolveRequestLocale({ cookie: 'en-US', acceptLanguage: 'es-MX,es;q=0.9' })).toBe(
      'en-US',
    );
  });

  it('falls through an unsupported or hidden cookie to Accept-Language', () => {
    expect(resolveRequestLocale({ cookie: 'xx', acceptLanguage: 'es' })).toBe('es-MX');
    expect(resolveRequestLocale({ cookie: 'ja-JP', acceptLanguage: 'en' })).toBe('en-US');
  });

  it('takes the most preferred enabled Accept-Language tag', () => {
    expect(resolveRequestLocale({ acceptLanguage: 'en-US,en;q=0.9' })).toBe('en-US');
    expect(resolveRequestLocale({ acceptLanguage: 'xx,de;q=0.9,es;q=0.8' })).toBe('es-MX');
  });

  it('falls back to Spanish', () => {
    expect(resolveRequestLocale({})).toBe('es-MX');
    expect(resolveRequestLocale({ cookie: '', acceptLanguage: 'fr, ja, *' })).toBe('es-MX');
  });
});
