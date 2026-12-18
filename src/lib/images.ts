import type { ImageMetadata } from 'astro';

/**
 * Every responsive image is AVIF: about half the bytes of WebP at the same look.
 * Quality 65 in AVIF matches roughly 90 in WebP, so photos still never look blocky.
 */
export const IMAGE_FORMAT = 'avif';
export const IMAGE_QUALITY = 65;

/**
 * Responsive widths for a source: the steps below its own width, plus the full width,
 * so large and high-density screens always get the sharpest file available.
 */
export function srcWidths(image: ImageMetadata, steps: number[]): number[] {
  return [...steps.filter((w) => w < image.width), image.width];
}
