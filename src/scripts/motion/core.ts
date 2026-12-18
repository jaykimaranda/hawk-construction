import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { Flip } from 'gsap/Flip';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, Flip, CustomEase);

/** The one easing curve used everywhere: cubic-bezier(0.76, 0, 0.24, 1). */
CustomEase.create('hawk', '0.76,0,0.24,1');
gsap.defaults({ ease: 'hawk', duration: 1 });

export { gsap, ScrollTrigger, SplitText, Flip };

export const MEDIA = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  lg: '(min-width: 1024px)',
  fine: '(hover: hover) and (pointer: fine)',
} as const;

export type Conditions = { motion: boolean; reduced: boolean; lg: boolean; fine: boolean };

export const prefersReduced = () => window.matchMedia(MEDIA.reduced).matches;

let lenis: Lenis | null = null;

/** Smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync. Off with reduced motion. */
export function setupLenis() {
  if (lenis || prefersReduced()) return lenis;
  lenis = new Lenis({ duration: 1.1, anchors: { offset: -80 }, autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const getLenis = () => lenis;

export function stopScroll() {
  lenis?.stop();
  document.documentElement.style.overflow = 'hidden';
}
export function startScroll() {
  lenis?.start();
  document.documentElement.style.overflow = '';
}
