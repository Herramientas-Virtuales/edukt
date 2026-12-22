/**
 * Editable content knobs for the edukt landing (`/`).
 *
 * Images live in `public/landing/`. Each slot below is a file name: drop
 * `<name>.webp` (or `.jpg` / `.jpeg` / `.png`) there and the landing picks it
 * up; an optional `<name>-960.<ext>` is served to narrow screens. Until a file
 * exists the slot shows a quiet placeholder.
 */
export const LANDING_IMAGE_SLOTS = {
  hero: 'hero',
  howItWorks: 'como-funciona',
  teacher: 'profesor',
  projects: 'proyectos',
  assessment: 'evaluacion',
  pace: 'ritmo',
  educators: 'docentes',
  institutions: 'instituciones',
  closing: 'cierre',
} as const;

export type LandingImageSlot = keyof typeof LANDING_IMAGE_SLOTS;

export const LANDING_CONFIG = {
  /**
   * Where "Solicitar una demo" writes to. Empty: the demo buttons send
   * visitors into the product instead.
   */
  contactEmail: '',
  year: 2026,
};
