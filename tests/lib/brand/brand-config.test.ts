import { describe, expect, it } from 'vitest';
import { DEFAULT_BRAND } from '@/lib/brand/brand-config';

describe('DEFAULT_BRAND (single-brand build)', () => {
  it('uses the edukt identity for full chrome', () => {
    expect(DEFAULT_BRAND.productName).toBe('edukt');
    expect(DEFAULT_BRAND.shortName).toBe('edukt');
    expect(DEFAULT_BRAND.markSrc).toBe('/edukt-mark.png');
    expect(DEFAULT_BRAND.themeColor).toBe('#245fe8');
  });

  it('marks its horizontal logo as already containing the wordmark', () => {
    expect(DEFAULT_BRAND.logoHasWordmark).toBe(true);
    expect(DEFAULT_BRAND.logoSrc).toBe('/edukt-logo.png');
  });
});
