/**
 * The look of a category (folder): a colour, which is one of the course-cover
 * themes, and an icon. Shared by the client (dialogs, tiles) and the folder
 * routes, which validate against the same allowlists.
 */
export const FOLDER_THEMES = ['mat', 'prog', 'cie', 'idi', 'gen'] as const;
export type FolderTheme = (typeof FOLDER_THEMES)[number];

/** Keys of the lucide icons a category can use (resolved in `components/home/folder-icons.ts`). */
export const FOLDER_ICONS = [
  'BookOpen',
  'Calculator',
  'Code',
  'FlaskConical',
  'Languages',
  'Palette',
  'Music',
  'Globe',
  'Briefcase',
  'HeartPulse',
  'Scale',
  'GraduationCap',
] as const;
export type FolderIcon = (typeof FOLDER_ICONS)[number];

export interface FolderAppearance {
  theme: FolderTheme;
  icon: FolderIcon;
}

export const isFolderTheme = (value: unknown): value is FolderTheme =>
  typeof value === 'string' && (FOLDER_THEMES as readonly string[]).includes(value);

export const isFolderIcon = (value: unknown): value is FolderIcon =>
  typeof value === 'string' && (FOLDER_ICONS as readonly string[]).includes(value);

/**
 * Reads the optional `theme` + `icon` of a request body. Both or neither:
 * `{ ok: true, appearance: undefined }` when neither is present, a refusal
 * when only one is present or a value is outside its allowlist.
 */
export function parseFolderAppearance(
  body: unknown,
): { ok: true; appearance: FolderAppearance | undefined } | { ok: false } {
  const { theme, icon } = (body ?? {}) as { theme?: unknown; icon?: unknown };
  if (theme === undefined && icon === undefined) return { ok: true, appearance: undefined };
  if (!isFolderTheme(theme) || !isFolderIcon(icon)) return { ok: false };
  return { ok: true, appearance: { theme, icon } };
}
