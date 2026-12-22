'use client';

import type { ReactNode } from 'react';

/** The library column of the home: inline on every screen size. */
export function HomeLibrary({ children }: { children: ReactNode }) {
  return (
    <div
      data-testid="home-library-inline"
      className="home-library-inline relative z-10 mt-12 w-full max-w-[1200px] flex flex-col"
    >
      {children}
    </div>
  );
}
