import type { ImageMetadata } from 'astro';

/** Encode quality for every responsive image: high enough that photos never look blocky. */
export const IMAGE_QUALITY = 88;

/**
 * Responsive widths for a source: the steps below its own width, plus the full width,
 * so large and high-density screens always get the sharpest file available.
 */
export function srcWidths(image: ImageMetadata, steps: number[]): number[] {
  return [...steps.filter((w) => w < image.width), image.width];
}
