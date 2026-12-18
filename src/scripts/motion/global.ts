import { gsap, prefersReduced, startScroll, stopScroll, MEDIA } from './core';

const LOADED_KEY = 'hawk-loaded';

/**
 * 1. First-visit loader: the mark draws in, the counter runs 00→100,
 * then the panel wipes up. Max 1.8s, once per session.
 * Resolves when the hero can start its intro.
 */
export function runLoader(): Promise<void> {
  const loader = document.querySelector<HTMLElement>('[data-loader]');
  const returning = document.documentElement.classList.contains('is-returning');
  if (!loader || returning || loader.dataset.done) {
    if (loader) loader.style.display = 'none';
    return Promise.resolve();
  }
  try {
    sessionStorage.setItem(LOADED_KEY, '1');
  } catch {
    /* private mode: loader just shows again next time */
  }

  const finish = () => {
    loader.dataset.done = '1';
    loader.style.display = 'none';
    document.documentElement.classList.add('is-returning');
    startScroll();
  };

  stopScroll();
  const bars = loader.querySelectorAll<SVGRectElement>('[data-loader-bar]');
  const connector = loader.querySelector('[data-loader-connector]');
  const count = loader.querySelector<HTMLElement>('[data-loader-count]');
  const counter = { v: 0 };

  return new Promise((resolve) => {
    if (prefersReduced()) {
      gsap
        .timeline({ onComplete: finish })
        .set(connector, { opacity: 1 })
        .call(() => count && (count.textContent = '100'))
        .to(loader, { autoAlpha: 0, duration: 0.6, ease: 'none' }, 0.5)
        .call(resolve, [], 0.7);
      return;
    }
    bars.forEach((bar) => {
      const len = bar.getTotalLength();
      gsap.set(bar, { strokeDasharray: len, strokeDashoffset: len });
    });
    const fonts = document.fonts?.ready ?? Promise.resolve();
    fonts.then(() => {
      gsap
        .timeline({ onComplete: finish })
        .to(bars, { strokeDashoffset: 0, duration: 0.9, stagger: 0.12 }, 0)
        .to(connector, { opacity: 1, duration: 0.3, ease: 'none' }, 0.85)
        .to(
          counter,
          {
            v: 100,
            duration: 1.1,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (count) count.textContent = String(Math.round(counter.v)).padStart(2, '0');
            },
          },
          0,
        )
        .to(loader, { yPercent: -100, duration: 0.8 }, 1.0)
        .call(resolve, [], 1.25);
    });
  });
}

/**
 * 2. Page transitions. A graphite panel wipes across between pages.
 * Links marked data-morph skip the panel so the card image can morph into the detail hero
 * (view-transition names set in the markup).
 */
let panelCovering = false;

export function setupPageTransitions() {
  const panel = () => document.querySelector<HTMLElement>('[data-page-transition-panel]');

  document.addEventListener('astro:before-preparation', (event) => {
    const e = event as Event & { loader: () => Promise<void>; sourceElement?: Element };
    const morph = e.sourceElement?.closest('[data-morph]');
    const el = panel();
    if (morph || !el) return;
    const original = e.loader;
    e.loader = async () => {
      const reduced = prefersReduced();
      const cover = reduced
        ? gsap.fromTo(el, { x: 0, xPercent: 0, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'none' })
        : gsap.fromTo(el, { x: 0, xPercent: -101, autoAlpha: 1 }, { xPercent: 0, duration: 0.7 });
      panelCovering = true;
      await Promise.all([original(), cover.then()]);
    };
  });
}

/** Called on every page load: slides the panel away if it is covering. Resolves when the intro may start. */
export function revealPage(): Promise<void> {
  const el = document.querySelector<HTMLElement>('[data-page-transition-panel]');
  if (!el || !panelCovering) return Promise.resolve();
  panelCovering = false;
  return new Promise((resolve) => {
    if (prefersReduced()) {
      gsap.to(el, { autoAlpha: 0, duration: 0.4, ease: 'none', onComplete: () => gsap.set(el, { xPercent: -101, autoAlpha: 1 }) });
      resolve();
      return;
    }
    gsap
      .timeline({ onComplete: () => gsap.set(el, { xPercent: -101 }) })
      .to(el, { xPercent: 101, duration: 0.8, delay: 0.1 })
      .call(resolve, [], 0.35);
  });
}

/** 5. Custom cursor: small dot that grows to "View" over project cards. Persisted across pages. */
export function setupCursor() {
  const root = document.querySelector<HTMLElement>('[data-cursor-el]');
  const dot = root?.querySelector<HTMLElement>('[data-cursor-dot]');
  const label = root?.querySelector<HTMLElement>('[data-cursor-label]');
  if (!root || !dot || !label) return;

  const mq = window.matchMedia(`${MEDIA.fine} and ${MEDIA.motion}`);
  const x = gsap.quickTo(root, 'x', { duration: 0.45, ease: 'power3.out' });
  const y = gsap.quickTo(root, 'y', { duration: 0.45, ease: 'power3.out' });
  let mode: 'dot' | 'link' | 'view' = 'dot';

  const setMode = (next: typeof mode) => {
    if (next === mode) return;
    mode = next;
    gsap.to(dot, { scale: next === 'view' ? 1 : next === 'link' ? 0.3 : 0.1, duration: 0.6 });
    gsap.to(label, { opacity: next === 'view' ? 1 : 0, duration: 0.3, ease: 'none' });
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    if (!root.classList.contains('cursor--active')) {
      gsap.set(root, { x: e.clientX, y: e.clientY });
      root.classList.add('cursor--active');
    }
    x(e.clientX);
    y(e.clientY);
    const target = e.target as Element | null;
    if (target?.closest('[data-cursor="view"]')) setMode('view');
    else if (target?.closest('a, button, summary, label, input, textarea')) setMode('link');
    else setMode('dot');
  };
  const onLeave = () => root.classList.remove('cursor--active');

  const apply = () => {
    if (mq.matches) {
      document.documentElement.classList.add('has-cursor');
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    } else {
      document.documentElement.classList.remove('has-cursor');
      root.classList.remove('cursor--active');
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    }
  };
  apply();
  mq.addEventListener('change', apply);
  // Reset to the small dot after each navigation.
  document.addEventListener('astro:after-swap', () => {
    setMode('dot');
    document.documentElement.classList.toggle('has-cursor', mq.matches);
  });
}
