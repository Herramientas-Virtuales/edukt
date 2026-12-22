import { existsSync } from 'node:fs';
import path from 'node:path';
import { LANDING_IMAGE_SLOTS, type LandingImageSlot } from '@/lib/brand/landing-config';

const EXTENSIONS = ['webp', 'jpg', 'jpeg', 'png'] as const;
const SMALL_WIDTH = 960;

const publicFile = (name: string) => path.join(process.cwd(), 'public', 'landing', name);

/** The image dropped into `public/landing/` for a slot, plus its narrow variant. */
function resolveLandingImage(slot: LandingImageSlot): { src: string; srcSet?: string } | null {
  const base = LANDING_IMAGE_SLOTS[slot];
  for (const ext of EXTENSIONS) {
    if (!existsSync(publicFile(`${base}.${ext}`))) continue;
    const src = `/landing/${base}.${ext}`;
    const small = `${base}-${SMALL_WIDTH}.${ext}`;
    return existsSync(publicFile(small))
      ? { src, srcSet: `/landing/${small} ${SMALL_WIDTH}w, ${src} 1672w` }
      : { src };
  }
  return null;
}

/**
 * One image slot on the landing. Renders the dropped-in image, or a quiet
 * placeholder naming the file it is waiting for.
 */
export function LandingImage({
  slot,
  alt,
  ratio = '16 / 9',
  sizes = '(max-width: 820px) 100vw, 720px',
  priority = false,
  className = '',
}: {
  slot: LandingImageSlot;
  alt: string;
  /** CSS aspect-ratio of the frame; the provided illustrations are 16:9. */
  ratio?: string;
  /** `sizes` for the responsive variants. */
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const image = resolveLandingImage(slot);
  return (
    <figure className={`lk-media ${className}`} style={{ aspectRatio: ratio }}>
      {image ? (
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.srcSet ? sizes : undefined}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
        />
      ) : (
        <div className="lk-media-placeholder" role="img" aria-label={alt}>
          <span>public/landing/{LANDING_IMAGE_SLOTS[slot]}.webp</span>
        </div>
      )}
    </figure>
  );
}
