import { describe, expect, it } from 'vitest';
import { FOLDER_ICONS, FOLDER_THEMES, parseFolderAppearance } from '@/lib/folder-appearance';

describe('parseFolderAppearance', () => {
  it('accepts every allowed theme and icon', () => {
    for (const theme of FOLDER_THEMES) {
      for (const icon of FOLDER_ICONS) {
        expect(parseFolderAppearance({ theme, icon })).toEqual({
          ok: true,
          appearance: { theme, icon },
        });
      }
    }
  });

  it('treats neither as no appearance', () => {
    expect(parseFolderAppearance({ name: 'x' })).toEqual({ ok: true, appearance: undefined });
    expect(parseFolderAppearance(undefined)).toEqual({ ok: true, appearance: undefined });
  });

  it.each([
    [{ theme: 'mat' }],
    [{ icon: 'Code' }],
    [{ theme: 'red', icon: 'Code' }],
    [{ theme: 'mat', icon: 'Skull' }],
    [{ theme: 1, icon: 'Code' }],
    [{ theme: null, icon: null }],
  ])('refuses %j', (body) => {
    expect(parseFolderAppearance(body)).toEqual({ ok: false });
  });
});
