import { describe, expect, it } from 'vitest';
import { coverThemeFor } from '@/lib/brand/cover-theme';

describe('coverThemeFor', () => {
  it.each([
    ['Matemáticas', 'mat'],
    ['Álgebra lineal', 'mat'],
    ['Cálculo I', 'mat'],
    ['Estadística', 'mat'],
    ['Probabilidad básica', 'mat'],
    ['Programación', 'prog'],
    ['GitHub desde cero', 'prog'],
    ['Introducción a Python', 'prog'],
    ['Desarrollo web', 'prog'],
    ['Ingeniería de software', 'prog'],
    ['Ciencias', 'cie'],
    ['Biología celular', 'cie'],
    ['Física moderna', 'cie'],
    ['QUÍMICA orgánica', 'cie'],
    ['Ciencias naturales', 'cie'],
    ['Idiomas', 'idi'],
    ['Inglés: present perfect', 'idi'],
    ['English grammar', 'idi'],
    ['Francés básico', 'idi'],
    ['Lengua y literatura', 'idi'],
    ['Historia del arte', 'gen'],
    ['Marketing digital', 'gen'],
    ['', 'gen'],
  ])('%s -> %s', (text, theme) => {
    expect(coverThemeFor(text)).toBe(theme);
  });

  it('handles missing input', () => {
    expect(coverThemeFor(undefined)).toBe('gen');
    expect(coverThemeFor(null)).toBe('gen');
  });
});
