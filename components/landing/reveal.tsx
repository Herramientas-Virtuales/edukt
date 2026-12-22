'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Wraps the landing: fades sections in as they scroll into view and drifts
 * `[data-parallax]` layers at their own speed for a sense of depth.
 *
 * Content is fully visible and still without JavaScript: the hidden starting
 * state only applies once this component has mounted and set `data-reveal`
 * on the root, and neither effect runs under `prefers-reduced-motion`.
 *
 * Parallax: each `[data-parallax="0.1"]` element moves by
 * `speed × (its distance from the viewport centre)`, written to its
 * `transform`. Put it on an element that has no transform of its own (not
 * on a `.lk-reveal`, which animates `transform` while fading in).
 */
export function RevealRoot({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    // ── Reveal ──
    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      const items = Array.from(root.querySelectorAll<HTMLElement>('.lk-reveal'));
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
      );
      root.setAttribute('data-reveal', '');
      items.forEach((item) => observer?.observe(item));
    }

    // ── Parallax ──
    const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-parallax]')).map((el) => ({
      el,
      speed: Number(el.dataset.parallax) || 0,
    }));
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      // Half the drift on narrow screens, where layers sit closer together.
      const scale = window.innerWidth < 820 ? 0.5 : 1;
      for (const { el, speed } of layers) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) continue;
        const offset = rect.top + rect.height / 2 - vh / 2;
        el.style.transform = `translate3d(0, ${(-offset * speed * scale).toFixed(1)}px, 0)`;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const stopParallax = () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
      layers.forEach(({ el }) => (el.style.transform = ''));
    };
    const onMotionChange = () => {
      if (motion.matches) stopParallax();
    };
    if (layers.length) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      motion.addEventListener('change', onMotionChange);
      update();
    }

    return () => {
      observer?.disconnect();
      stopParallax();
      motion.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
