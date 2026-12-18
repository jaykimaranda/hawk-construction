/**
 * HAWK motion: GSAP + ScrollTrigger + Lenis.
 * Global pieces (smooth scroll, loader, page transitions, cursor) are set up once.
 * Page pieces are rebuilt on every `astro:page-load` inside a gsap.matchMedia,
 * and reverted on `astro:before-swap`, so nothing leaks between pages.
 */
import { gsap, ScrollTrigger, MEDIA, setupLenis, getLenis, startScroll, type Conditions } from './core';
import { runLoader, setupPageTransitions, revealPage, setupCursor } from './global';
import {
  prepareIntro,
  setupHeader,
  setupMenu,
  setupScroll,
  setupFilters,
  setupServicePreview,
  setupFaq,
  setupForm,
} from './page';

let mm: gsap.MatchMedia | null = null;
let firstLoad = true;

function initPage() {
  const ready = (firstLoad ? runLoader() : revealPage()).then(() => document.fonts?.ready);
  firstLoad = false;

  mm = gsap.matchMedia();
  mm.add(MEDIA, (ctx) => {
    const c = ctx.conditions as Conditions;
    let alive = true;
    const cleanups = [setupHeader(c), setupMenu(c), setupFilters(c), setupServicePreview(c), setupFaq(c), setupForm(c)];
    const intro = prepareIntro(c);

    ready.then(() => {
      if (!alive) return;
      ctx.add(() => {
        intro.play();
        setupScroll(c);
      });
      ScrollTrigger.refresh();
    });

    return () => {
      alive = false;
      cleanups.forEach((fn) => fn?.());
    };
  });
}

export function start() {
  setupLenis();
  setupPageTransitions();
  setupCursor();

  document.addEventListener('astro:page-load', () => {
    getLenis()?.resize();
    startScroll();
    initPage();
  });

  document.addEventListener('astro:before-swap', () => {
    mm?.revert();
    mm = null;
    ScrollTrigger.getAll().forEach((t) => t.kill());
  });

  // The router replaces <html> attributes on swap: put back the classes owned by script.
  document.addEventListener('astro:after-swap', () => {
    const root = document.documentElement;
    root.classList.add('is-returning');
    if (getLenis()) root.classList.add('lenis', 'lenis-smooth');
  });
}
