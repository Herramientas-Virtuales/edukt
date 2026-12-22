import './course-cover.css';

/**
 * edukt course cover standard: 16:9, category tint + geometric motif on the
 * right, category label and title (Inter, max 3 lines) on the left, course
 * data and the edukt mark along the bottom. Every size scales with the
 * cover's own width (container query units), so one component serves a
 * large card and a thumbnail alike.
 */
export const COURSE_COVER_THEMES = {
  mat: { label: 'Matemáticas', ink: '#9a3412', tint: '#ffedd5' },
  prog: { label: 'Programación', ink: '#1c4cc4', tint: '#e8effd' },
  cie: { label: 'Ciencias', ink: '#166534', tint: '#dcfce7' },
  idi: { label: 'Idiomas', ink: '#9d174d', tint: '#fce7f3' },
  gen: { label: 'General', ink: '#334155', tint: '#eef2f7' },
} as const;

export type CourseCoverTheme = keyof typeof COURSE_COVER_THEMES;

function Motif({ theme, ink, tint }: { theme: CourseCoverTheme; ink: string; tint: string }) {
  switch (theme) {
    case 'mat':
      return (
        <>
          <g fill="none" stroke={ink} strokeWidth="6" opacity="0.9">
            <circle cx="96" cy="90" r="56" />
            <path d="M96 34v112M40 90h112" />
          </g>
          <path d="M96 90V34a56 56 0 0156 56z" fill={ink} opacity="0.9" />
          <path d="M96 90h56a56 56 0 01-56 56z" fill={ink} opacity="0.35" />
        </>
      );
    case 'prog':
      return (
        <>
          <g
            fill="none"
            stroke={ink}
            strokeWidth="10"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.9"
          >
            <path d="M62 52L28 90l34 38" />
            <path d="M130 52l34 38-34 38" />
          </g>
          <path
            d="M108 40L84 140"
            stroke={ink}
            strokeWidth="10"
            strokeLinecap="round"
            opacity="0.4"
          />
        </>
      );
    case 'cie':
      return (
        <>
          <g fill="none" stroke={ink} strokeWidth="5" opacity="0.4">
            <circle cx="100" cy="90" r="62" />
            <circle cx="100" cy="90" r="40" />
          </g>
          <path d="M100 136c-30-18-34-58-4-86 30 28 26 68 4 86z" fill={ink} opacity="0.9" />
          <path d="M100 136V72" stroke={tint} strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case 'idi':
      return (
        <>
          <path
            d="M40 48h80a10 10 0 0110 10v40a10 10 0 01-10 10H74l-22 18v-18H40a10 10 0 01-10-10V58a10 10 0 0110-10z"
            fill={ink}
            opacity="0.9"
          />
          <path
            d="M86 92h66a8 8 0 018 8v34a8 8 0 01-8 8h-8v16l-18-16H86a8 8 0 01-8-8v-34a8 8 0 018-8z"
            fill={ink}
            opacity="0.4"
          />
        </>
      );
    default:
      return (
        <g fill={ink}>
          <rect x="40" y="40" width="44" height="44" rx="6" opacity="0.9" />
          <rect x="96" y="40" width="44" height="44" rx="6" opacity="0.4" />
          <rect x="40" y="96" width="44" height="44" rx="6" opacity="0.4" />
          <rect x="96" y="96" width="44" height="44" rx="6" opacity="0.9" />
        </g>
      );
  }
}

export function CourseCover({
  title,
  theme = 'gen',
  meta,
  categoryLabel,
  className = '',
}: {
  title: string;
  theme?: CourseCoverTheme;
  meta?: string;
  /** Overrides the theme's category name (e.g. a custom folder name). */
  categoryLabel?: string;
  className?: string;
}) {
  const t = COURSE_COVER_THEMES[theme];
  return (
    <div
      className={`course-cover ${className}`}
      style={{ background: t.tint, ['--cc-ink' as string]: t.ink }}
    >
      <svg
        className="course-cover-motif"
        viewBox="0 0 170 180"
        preserveAspectRatio="xMaxYMid meet"
        aria-hidden="true"
      >
        <Motif theme={theme} ink={t.ink} tint={t.tint} />
      </svg>
      <div className="course-cover-body">
        <div className="course-cover-head">
          <span className="course-cover-category">{categoryLabel ?? t.label}</span>
          <span className="course-cover-title">{title}</span>
        </div>
        <div className="course-cover-foot">
          {meta ? <span className="course-cover-meta">{meta}</span> : <span />}
          <img className="course-cover-mark" src="/edukt-mark.png" alt="" />
        </div>
      </div>
    </div>
  );
}
