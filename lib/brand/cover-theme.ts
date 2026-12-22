import type { CourseCoverTheme } from '@/components/course-cover/course-cover';

const RULES: ReadonlyArray<readonly [CourseCoverTheme, RegExp]> = [
  ['mat', /\b(?:matem|algebra|calcul|estad|probab)/],
  ['prog', /\b(?:program|codigo|software|git|python|web)/],
  ['cie', /\b(?:cienc|biolog|fis(?:ic|\b)|quim|natur)/],
  ['idi', /\b(?:idioma|ingles|english|frances|lengua)/],
];

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/**
 * Picks a course-cover theme from free text (a folder name, or a course title
 * when it has no folder) by accent-insensitive keyword match. First rule wins;
 * anything unmatched is 'gen'.
 */
export function coverThemeFor(text: string | null | undefined): CourseCoverTheme {
  if (!text) return 'gen';
  const normalized = normalize(text);
  for (const [theme, pattern] of RULES) {
    if (pattern.test(normalized)) return theme;
  }
  return 'gen';
}
