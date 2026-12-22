/**
 * `/` — the public edukt landing.
 *
 * The product home moved to `/app` (see `lib/brand/routes.ts`); every
 * in-product "home" link goes there. The landing is outside the access-code
 * gate (`components/access-code-guard.tsx`) and calls no API.
 */
import type { Metadata } from 'next';
import { Landing } from '@/components/landing/landing';

export const metadata: Metadata = {
  title: 'edukt — Aprender, reinventado',
  description:
    'edukt convierte cualquier documento en una clase interactiva con un profesor de IA y compañeros virtuales. La plataforma de educación superior para universidades.',
};

export default function LandingPage() {
  return <Landing />;
}
