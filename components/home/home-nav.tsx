'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { useI18n } from '@/lib/hooks/use-i18n';
import { LANDING_HREF } from '@/lib/brand/routes';
import { cn } from '@/lib/utils';

export type HomeNavKey = 'home' | 'categories' | 'courses';

const SECTION_IDS: Record<HomeNavKey, string> = {
  home: 'home-top',
  categories: 'home-categories',
  courses: 'home-courses',
};

/**
 * The /app top bar (desktop): logo to the landing, in-page links to the
 * home's sections, and the shared controls (language, theme, settings) on the
 * right. The active link follows the scroll position.
 */
export function HomeNavBar({
  mobile,
  inFolder,
  onShowCategories,
  controls,
}: {
  /** A category is open: "Categorías" returns to the root view first. */
  /** Phone layout: the links and controls live in a menu sheet. */
  mobile: boolean;
  inFolder: boolean;
  onShowCategories: () => void;
  controls: ReactNode;
}) {
  const { t } = useI18n();
  const [active, setActive] = useState<HomeNavKey>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const menuVisible = mobile && menuOpen;

  useEffect(() => {
    const update = () => {
      let current: HomeNavKey = 'home';
      for (const key of ['categories', 'courses'] as const) {
        const el = document.getElementById(SECTION_IDS[key]);
        if (el && el.getBoundingClientRect().top <= 140) current = key;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && window.scrollY > 0) current = 'courses';
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [inFolder]);

  const scrollTo = (key: HomeNavKey) => {
    const el = document.getElementById(SECTION_IDS[key]);
    if (key === 'home' || !el) window.scrollTo({ top: 0, behavior: 'smooth' });
    else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActive(key);
  };

  const link = (key: HomeNavKey, label: string, onClick: () => void) => (
    <a
      key={key}
      href={`#${SECTION_IDS[key]}`}
      aria-current={active === key ? 'location' : undefined}
      onClick={(event) => {
        event.preventDefault();
        setMenuOpen(false);
        onClick();
      }}
      className={cn(
        'inline-flex h-11 items-center rounded-[10px] px-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245fe8]',
        active === key
          ? 'bg-[#e8effd] font-semibold text-[#1c4cc4] dark:bg-[#245fe8]/20 dark:text-[#93b5f6]'
          : 'font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10',
      )}
    >
      {label}
    </a>
  );

  const links = [
    link('home', t('home.library.navHome'), () => scrollTo('home')),
    link('categories', t('home.library.categories'), () => {
      if (inFolder) {
        onShowCategories();
        requestAnimationFrame(() => requestAnimationFrame(() => scrollTo('categories')));
      } else scrollTo('categories');
    }),
    link('courses', t('home.library.myCourses'), () => scrollTo('courses')),
  ];

  return (
    <header
      ref={headerRef}
      data-testid="home-nav"
      className="home-nav sticky top-0 z-40 -mx-4 -mt-4 self-stretch border-b border-[#e3e8f2] bg-white pt-[env(safe-area-inset-top,0px)] md:-mx-8 md:-mt-8 dark:border-white/10 dark:bg-gray-900"
    >
      <div className="mx-auto flex h-[68px] w-full max-w-[1264px] items-center gap-6 px-4 md:px-8">
        <a
          href={LANDING_HREF}
          aria-label={t('home.library.logoLabel')}
          className="flex h-11 shrink-0 items-center rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245fe8]"
        >
          <img
            src="/edukt-logo.png"
            alt="edukt"
            className="h-7 w-auto dark:invert dark:hue-rotate-180 dark:brightness-110"
          />
        </a>
        {mobile ? (
          <button
            ref={menuButtonRef}
            type="button"
            data-testid="home-nav-menu-button"
            aria-label={t('home.library.menu')}
            aria-expanded={menuVisible}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
            className="ml-auto inline-flex size-11 items-center justify-center rounded-[10px] text-[#102440] hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245fe8] dark:text-white dark:hover:bg-white/10"
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <Menu className="size-5" aria-hidden />
            )}
          </button>
        ) : (
          <>
            <nav aria-label={t('home.library.navLabel')} className="flex items-center gap-1">
              {links}
            </nav>
            <div className="ml-auto flex items-center">{controls}</div>
          </>
        )}
      </div>
      {menuVisible && (
        <div
          id={menuId}
          data-testid="home-nav-menu"
          className="absolute inset-x-0 top-full border-b border-[#e3e8f2] bg-white px-4 pb-4 pt-2 shadow-lg dark:border-white/10 dark:bg-gray-900"
        >
          <nav aria-label={t('home.library.navLabel')} className="flex flex-col gap-1">
            {links}
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-[#e3e8f2] pt-3 dark:border-white/10">
            {controls}
          </div>
        </div>
      )}
    </header>
  );
}
