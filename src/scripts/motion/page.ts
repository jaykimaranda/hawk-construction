import { gsap, ScrollTrigger, SplitText, Flip, getLenis, startScroll, stopScroll, type Conditions } from './core';

type Cleanup = () => void;
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

/* ------------------------------------------------------------------ */
/* Intro: hero headline lines, hero photo, hero footer                */
/* ------------------------------------------------------------------ */

/** Sets the hidden start state now and returns a paused timeline to play once the page is revealed. */
export function prepareIntro(c: Conditions) {
  const tl = gsap.timeline({ paused: true });
  const headings = $('[data-split-hero]');
  const media = document.querySelector('[data-hero-media]');
  const footer = document.querySelector('[data-hero-footer]');

  if (c.reduced) {
    const targets = [...headings, footer].filter(Boolean);
    gsap.set(targets, { autoAlpha: 0 });
    tl.to(targets, { autoAlpha: 1, duration: 0.8, ease: 'none' });
    return tl;
  }

  gsap.set(headings, { autoAlpha: 0 });
  if (media) gsap.set(media, { scale: 1.12 });
  if (footer) gsap.set(footer, { autoAlpha: 0, y: 24 });

  tl.add(() => {
    headings.forEach((el) => {
      gsap.set(el, { autoAlpha: 1 });
      const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: splitAria(el) });
      gsap.from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.1 });
    });
  }, 0);
  if (media) tl.to(media, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0);
  if (footer) tl.to(footer, { autoAlpha: 1, y: 0, duration: 1 }, 0.45);
  return tl;
}

/* ------------------------------------------------------------------ */
/* 3. Header: hides on scroll down, returns on scroll up              */
/* ------------------------------------------------------------------ */

export function setupHeader(c: Conditions): Cleanup | void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const update = (scroll: number, direction: number) => {
    header.classList.toggle('site-header--solid', scroll > 40);
    if (header.classList.contains('site-header--menu-open')) return;
    const hide = !c.reduced && direction === 1 && scroll > 160;
    gsap.to(header, { yPercent: hide ? -100 : 0, duration: 0.7, overwrite: true });
  };
  update(window.scrollY, 0);
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => update(self.scroll(), self.direction),
  });
}

/* ------------------------------------------------------------------ */
/* 3. Full-screen overlay menu with staggered link reveal             */
/* ------------------------------------------------------------------ */

export function setupMenu(c: Conditions): Cleanup | void {
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!menu || !toggle) return;
  const panel = menu.querySelector('[data-menu-panel]');
  const links = $<HTMLAnchorElement>('[data-menu-link]', menu);
  const labels = links.map((l) => l.querySelector('.menu-overlay__label') ?? l);
  const meta = menu.querySelector('[data-menu-meta]');
  const label = toggle.querySelector('[data-menu-label]');
  const focusables = $<HTMLElement>('a', menu);

  const tl = gsap.timeline({ paused: true });
  if (c.reduced) {
    gsap.set(panel, { y: 0, yPercent: 0 });
    gsap.set(menu, { autoAlpha: 0 });
    tl.to(menu, { autoAlpha: 1, duration: 0.4, ease: 'none' });
  } else {
    tl.fromTo(panel, { y: 0, yPercent: -100 }, { yPercent: 0, duration: 0.9 })
      .fromTo(labels, { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.07 }, 0.35)
      .fromTo(meta, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'none' }, 0.7);
  }

  let open = false;
  const set = (next: boolean) => {
    open = next;
    toggle.setAttribute('aria-expanded', String(next));
    menu.setAttribute('aria-hidden', String(!next));
    focusables.forEach((a) => (a.tabIndex = next ? 0 : -1));
    if (label) label.textContent = next ? 'Close' : 'Menu';
    if (next) {
      menu.classList.add('menu-overlay--open');
      header?.classList.add('site-header--menu-open');
      gsap.to(header, { yPercent: 0, duration: 0.5, overwrite: true });
      stopScroll();
      tl.timeScale(1).play();
    } else {
      header?.classList.remove('site-header--menu-open');
      tl.timeScale(1.6)
        .reverse()
        .then(() => {
          if (!open) menu.classList.remove('menu-overlay--open');
        });
      startScroll();
    }
  };
  const onToggle = () => set(!open);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      set(false);
      toggle.focus();
    }
  };
  toggle.addEventListener('click', onToggle);
  document.addEventListener('keydown', onKey);
  return () => {
    toggle.removeEventListener('click', onToggle);
    document.removeEventListener('keydown', onKey);
    if (open) startScroll();
  };
}

/* ------------------------------------------------------------------ */
/* Scroll reveals                                                     */
/* ------------------------------------------------------------------ */

const ONCE = { start: 'top 88%', once: true } as const;

/** 6. Headlines: line-by-line mask reveal. */
/** Headings keep SplitText's aria-label; other elements can't carry one, so their split words stay readable instead. */
const splitAria = (el: Element) => (/^H[1-6]$/.test(el.tagName) ? 'auto' : 'none');

function splitHeadlines(c: Conditions) {
  $('[data-split]:not([data-split-hero])').forEach((el) => {
    if (c.reduced) {
      gsap.from(el, { autoAlpha: 0, duration: 0.8, ease: 'none', scrollTrigger: { trigger: el, ...ONCE } });
      return;
    }
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      aria: splitAria(el),
      autoSplit: true,
      onSplit(self) {
        if (el.dataset.revealed) return;
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: 1.1,
          stagger: 0.09,
          scrollTrigger: { trigger: el, ...ONCE },
          onComplete: () => {
            el.dataset.revealed = '1';
          },
        });
      },
    });
  });
}

/** Intro statement: every word starts grey and fills to graphite as you scroll through it. */
function scrollFill(c: Conditions) {
  if (c.reduced) return;
  const root = getComputedStyle(document.documentElement);
  const ink = root.getPropertyValue('--color-graphite').trim() || '#141517';
  const grey = root.getPropertyValue('--color-rule').trim() || '#c4c3be';
  // Each word is painted by two background layers clipped to the text: ink on top of grey.
  // Scrolling widens the ink layer, so every word fills left to right in reading order.
  $('[data-fill]').forEach((el) => {
    const split = SplitText.create(el, { type: 'words', wordsClass: 'fill-word', aria: 'none' });
    gsap.set(split.words, {
      color: 'transparent',
      backgroundImage: `linear-gradient(${ink}, ${ink}), linear-gradient(${grey}, ${grey})`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: '0% 100%, 100% 100%',
      backgroundClip: 'text',
      webkitBackgroundClip: 'text',
    });
    gsap.to(split.words, {
      backgroundSize: '100% 100%, 100% 100%',
      ease: 'none',
      duration: 0.3,
      stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.5 },
    });
  });
}

/** 7. Images: clip-path reveal bottom→top with scale 1.1→1. */
function revealImages(c: Conditions, galleryTween?: gsap.core.Tween) {
  $('[data-reveal="image"]').forEach((frame) => {
    const img = frame.querySelector('[data-reveal-img]');
    const inGallery = galleryTween && frame.closest('[data-gallery]');
    const trigger = inGallery
      ? { trigger: frame, containerAnimation: galleryTween, start: 'left 95%', once: true }
      : { trigger: frame, ...ONCE };
    if (c.reduced) {
      gsap.from(frame, { autoAlpha: 0, duration: 0.8, ease: 'none', scrollTrigger: trigger });
      return;
    }
    const tl = gsap.timeline({ scrollTrigger: trigger });
    tl.fromTo(frame, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2 });
    if (img) tl.fromTo(img, { scale: 1.1 }, { scale: 1, duration: 1.2 }, 0);
    tl.set(frame, { clearProps: 'clipPath' });
  });
}

/** 8. Grid hairlines draw in. */
function drawHairlines(c: Conditions) {
  if (c.reduced) return;
  $('[data-hairline]').forEach((line) => {
    gsap.fromTo(
      line,
      { scaleX: 0, transformOrigin: 'left center' },
      { scaleX: 1, duration: 1.2, scrollTrigger: { trigger: line, start: 'top 92%', once: true } },
    );
  });
  const vertical = $('[data-hairline-v]');
  if (vertical.length) {
    gsap.fromTo(
      vertical,
      { scaleY: 0, transformOrigin: 'top center' },
      { scaleY: 1, duration: 1.2, stagger: 0.06, scrollTrigger: { trigger: vertical[0].parentElement, start: 'top 85%', once: true } },
    );
  }
}

/** 9. Numbers count up when in view. Years (e.g. 1911) are left as they are. */
function countUp(c: Conditions) {
  $('[data-count]').forEach((el) => {
    const raw = el.textContent?.trim() ?? '';
    const match = raw.match(/^(\D*)([\d,]*\.?\d+)(.*)$/);
    if (!match) return;
    const [, pre, num, suf] = match;
    const target = parseFloat(num.replace(/,/g, ''));
    const isYear = !num.includes(',') && !suf && target >= 1800 && target <= 2100;
    if (isYear || target === 0 || c.reduced) return;
    const decimals = (num.split('.')[1] ?? '').length;
    const format = (v: number) => {
      const fixed = v.toFixed(decimals);
      return num.includes(',') ? Number(fixed).toLocaleString('en-CA', { minimumFractionDigits: decimals }) : fixed;
    };
    const obj = { v: 0 };
    el.textContent = pre + format(0) + suf;
    gsap.to(obj, {
      v: target,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, ...ONCE },
      onUpdate: () => {
        el.textContent = pre + format(obj.v) + suf;
      },
      onComplete: () => {
        el.textContent = raw;
      },
    });
  });
}

/** 10. Hero photo: subtle parallax and scale on scroll. */
function parallax(c: Conditions) {
  if (c.reduced) return;
  const hero = document.querySelector('[data-hero]');
  const media = document.querySelector('[data-hero-media]');
  if (hero && media) {
    gsap.to(media, {
      yPercent: 12,
      scale: 1.06,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  }
  const detailImg = document.querySelector('[data-parallax-img]');
  if (detailImg) {
    gsap.fromTo(
      detailImg,
      { yPercent: -10 },
      {
        yPercent: 0,
        ease: 'none',
        scrollTrigger: { trigger: detailImg.closest('[data-parallax-wrap]'), start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  }
  $('[data-parallax]').forEach((wrap) => {
    const img = wrap.querySelector('img');
    if (!img) return;
    gsap.fromTo(
      img,
      { yPercent: -5, scale: 1.1 },
      { yPercent: 5, scale: 1.1, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });
}

/** 12. Mono labels: quick scramble. Labels holding links get a typewriter wipe instead. */
function scrambleLabels(c: Conditions) {
  $('[data-scramble]').forEach((el) => {
    if (c.reduced) return;
    if (el.children.length) {
      gsap.fromTo(
        el,
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'steps(14)', scrollTrigger: { trigger: el, start: 'top 95%', once: true } },
      );
      return;
    }
    const text = el.textContent ?? '';
    gsap.to(el, {
      duration: Math.min(1.1, 0.4 + text.length * 0.02),
      ease: 'none',
      scrambleText: { text, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/', revealDelay: 0.15, speed: 0.6 },
      scrollTrigger: { trigger: el, start: 'top 95%', once: true },
    });
  });
}

/** Staggered rows: stats, logos, contact rows, spec sheet (14), comparison table (16). */
function staggerGroups(c: Conditions) {
  const groups: [string, string][] = [
    ['[data-stagger]', '[data-stagger-item]'],
    ['[data-spec]', '[data-spec-row]'],
    ['[data-compare]', '[data-compare-row]'],
  ];
  groups.forEach(([parentSel, itemSel]) => {
    $(parentSel).forEach((parent) => {
      const items = $(itemSel, parent);
      if (!items.length) return;
      // Rows rise out of a clip, never half-transparent, so text keeps full contrast mid-reveal.
      gsap.from(items, {
        ...(c.reduced ? { autoAlpha: 0 } : { clipPath: 'inset(0% 0% 100% 0%)', y: 28 }),
        duration: c.reduced ? 0.6 : 0.9,
        ease: c.reduced ? 'none' : 'hawk',
        clearProps: 'clipPath',
        stagger: 0.08,
        scrollTrigger: { trigger: parent, start: 'top 85%', once: true },
      });
    });
  });
}

/* ------------------------------------------------------------------ */
/* 11. Process: pinned, steps activate with a progress line            */
/* ------------------------------------------------------------------ */

function processSteps(c: Conditions) {
  const section = document.querySelector<HTMLElement>('[data-process]');
  if (!section) return;
  const steps = $('[data-process-step]', section);
  const part = (s: Element, sel: string) => s.querySelector<HTMLElement>(sel);
  const lines = steps.map((s) => part(s, '[data-process-line]'));
  const numbers = steps.map((s) => part(s, '.process__step-number'));
  const bodies = steps.map((s) => part(s, '.process__step-body'));
  const signal = getComputedStyle(section).getPropertyValue('--color-signal-ink').trim() || '#b93a08';

  if (c.reduced) {
    gsap.set(lines, { scaleX: 1 });
    steps.forEach((s) => s.classList.add('process__step--active'));
    return;
  }

  // Everything starts dim; motion owns the active state from here.
  steps.forEach((s) => s.classList.remove('process__step--active'));
  const steel = getComputedStyle(numbers[0]!).color;
  gsap.set(lines, { scaleX: 0 });
  gsap.set(numbers, { color: steel });
  const dim = { opacity: 0.3, y: 14 };
  const lit = { opacity: 1, y: 0 };

  if (c.lg) {
    // Pinned: one orange line runs across the five columns. Each step lights up as the line reaches it.
    gsap.set(numbers[0], { color: signal });
    // Waiting steps dim just before the section scrolls in, so nothing sits half-faded off screen.
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      onEnter: () => gsap.set(bodies.slice(1), dim),
      onLeaveBack: () => gsap.set(bodies.slice(1), lit),
    });
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section,
        start: 'bottom bottom',
        end: () => `+=${window.innerHeight * 2}`,
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    });
    steps.forEach((_, i) => {
      tl.to(lines[i], { scaleX: 1, duration: 1 }, i);
      if (i > 0) {
        tl.fromTo(bodies[i], dim, { ...lit, duration: 0.45, ease: 'hawk', immediateRender: false }, i - 0.05);
        tl.to(numbers[i], { color: signal, duration: 0.3 }, i - 0.05);
      }
    });
    tl.to({}, { duration: 0.4 });
    return;
  }

  // Phones and tablets: steps are stacked. Each one draws its line and lights up as it scrolls in.
  steps.forEach((s, i) => {
    ScrollTrigger.create({
      trigger: s,
      start: 'top bottom',
      onEnter: () => gsap.set(bodies[i], dim),
      onLeaveBack: () => gsap.set(bodies[i], lit),
    });
    gsap
      .timeline({ scrollTrigger: { trigger: s, start: 'top 85%', end: 'top 50%', scrub: 0.6 } })
      .to(lines[i], { scaleX: 1, duration: 1, ease: 'none' }, 0)
      .to(numbers[i], { color: signal, duration: 0.3, ease: 'none' }, 0.1)
      .fromTo(bodies[i], dim, { ...lit, duration: 0.7, ease: 'hawk', immediateRender: false }, 0.15);
  });
}

/* ------------------------------------------------------------------ */
/* 14. Project gallery: scrolls horizontally while pinned             */
/* ------------------------------------------------------------------ */

function gallery(c: Conditions) {
  const section = document.querySelector<HTMLElement>('[data-gallery]');
  const track = section?.querySelector<HTMLElement>('[data-gallery-track]');
  if (!section || !track || c.reduced || !c.lg) return undefined;
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  if (distance() <= 0) return undefined;
  return gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'center center',
      end: () => `+=${distance()}`,
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
    },
  });
}

/* ------------------------------------------------------------------ */
/* 18. Footer: oversized wordmark reveals at the bottom               */
/* ------------------------------------------------------------------ */

function footerWordmark(c: Conditions) {
  const mark = document.querySelector('[data-footer-wordmark]');
  if (!mark) return;
  if (c.reduced) {
    gsap.from(mark, { autoAlpha: 0, duration: 0.8, ease: 'none', scrollTrigger: { trigger: mark, start: 'top 95%', once: true } });
    return;
  }
  gsap.fromTo(
    mark,
    { yPercent: 100 },
    {
      yPercent: 0,
      ease: 'none',
      scrollTrigger: { trigger: mark.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: 0.8 },
    },
  );
}

/** All scroll-driven animations. Runs once the page is revealed. */
export function setupScroll(c: Conditions) {
  const galleryTween = gallery(c);
  processSteps(c);
  splitHeadlines(c);
  scrollFill(c);
  revealImages(c, galleryTween);
  drawHairlines(c);
  countUp(c);
  parallax(c);
  scrambleLabels(c);
  staggerGroups(c);
  footerWordmark(c);
}

/* ------------------------------------------------------------------ */
/* 13. Projects: sector filters with a FLIP reflow                    */
/* ------------------------------------------------------------------ */

export function setupFilters(c: Conditions): Cleanup | void {
  const explorer = document.querySelector<HTMLElement>('[data-explorer]');
  if (!explorer) return;
  const buttons = $<HTMLButtonElement>('[data-filter]', explorer);
  const items = $('[data-flip-item]', explorer);
  const empty = explorer.querySelector<HTMLElement>('[data-filter-empty]');

  const apply = (value: string, animate: boolean) => {
    const state = Flip.getState(items);
    buttons.forEach((b) => {
      const active = b.dataset.filter === value;
      b.classList.toggle('project-explorer__filter--active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    let shown = 0;
    items.forEach((item) => {
      const match = value === 'all' || item.dataset.sector === value;
      item.hidden = !match;
      if (match && !item.classList.contains('project-explorer__featured')) shown++;
    });
    // Cards that come into view through a filter should not wait for their scroll reveal.
    items
      .filter((item) => !item.hidden)
      .forEach((item) => {
        const els = item.querySelectorAll('[data-reveal], [data-reveal-img]');
        gsap.killTweensOf(els);
        gsap.set(els, { clearProps: 'clipPath,transform,opacity,visibility' });
      });
    explorer.classList.toggle('project-explorer--filtered', value !== 'all');
    if (empty) empty.hidden = value === 'all' || shown > 0;
    if (animate && !c.reduced) {
      Flip.from(state, {
        duration: 0.9,
        ease: 'hawk',
        absolute: true,
        nested: true,
        prune: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.15 }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.4, ease: 'none' }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else {
      ScrollTrigger.refresh();
    }
  };

  const onClick = (e: Event) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-filter]');
    if (btn?.dataset.filter) apply(btn.dataset.filter, true);
  };
  explorer.addEventListener('click', onClick);

  const fromUrl = new URLSearchParams(location.search).get('sector');
  const preset = fromUrl ? buttons.find((b) => b.dataset.filter?.toLowerCase() === fromUrl.toLowerCase()) : undefined;
  if (preset?.dataset.filter) apply(preset.dataset.filter, false);

  return () => explorer.removeEventListener('click', onClick);
}

/* ------------------------------------------------------------------ */
/* 15. Services: image preview follows the cursor over the rows       */
/* ------------------------------------------------------------------ */

export function setupServicePreview(c: Conditions): Cleanup | void {
  const list = document.querySelector<HTMLElement>('[data-service-list]');
  const preview = list?.querySelector<HTMLElement>('[data-preview]');
  if (!list || !preview || c.reduced || !c.fine || !c.lg) return;
  const images = $('[data-preview-img]', preview);
  const x = gsap.quickTo(preview, 'x', { duration: 0.7, ease: 'power3.out' });
  const y = gsap.quickTo(preview, 'y', { duration: 0.7, ease: 'power3.out' });
  let current = -1;
  let visible = false;

  const show = (index: number) => {
    if (index === current) return;
    current = index;
    images.forEach((img) => {
      const on = Number(img.dataset.previewImg) === index;
      gsap.to(img, { opacity: on ? 1 : 0, scale: on ? 1 : 1.08, duration: 0.6, overwrite: true });
    });
    if (!visible) {
      visible = true;
      gsap.fromTo(preview, { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.6, overwrite: 'auto' });
    }
  };
  const hide = () => {
    if (!visible) return;
    visible = false;
    current = -1;
    gsap.to(preview, { autoAlpha: 0, scale: 0.85, duration: 0.5, overwrite: 'auto' });
  };
  const onMove = (e: PointerEvent) => {
    x(e.clientX + 24);
    y(e.clientY - 87);
    const row = (e.target as Element).closest<HTMLElement>('[data-preview-index]');
    if (row) show(Number(row.dataset.previewIndex));
    else hide();
  };
  gsap.set(preview, { x: 0, y: 0 });
  list.addEventListener('pointermove', onMove);
  list.addEventListener('pointerleave', hide);
  return () => {
    list.removeEventListener('pointermove', onMove);
    list.removeEventListener('pointerleave', hide);
  };
}

/* ------------------------------------------------------------------ */
/* 16. FAQ accordion with smooth height                               */
/* ------------------------------------------------------------------ */

export function setupFaq(c: Conditions): Cleanup | void {
  const items = $<HTMLDetailsElement>('[data-faq]');
  if (!items.length || c.reduced) return;
  const handlers = items.map((item) => {
    const summary = item.querySelector('summary');
    const body = item.querySelector<HTMLElement>('[data-faq-body]');
    const onClick = (e: Event) => {
      if (!body) return;
      e.preventDefault();
      if (item.open) {
        gsap.to(body, {
          height: 0,
          duration: 0.7,
          overwrite: true,
          onComplete: () => {
            item.open = false;
            gsap.set(body, { clearProps: 'height' });
            ScrollTrigger.refresh();
          },
        });
      } else {
        item.open = true;
        gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.8, overwrite: true, onComplete: () => ScrollTrigger.refresh() });
      }
    };
    summary?.addEventListener('click', onClick);
    return () => summary?.removeEventListener('click', onClick);
  });
  return () => handlers.forEach((off) => off());
}

/* ------------------------------------------------------------------ */
/* 17. Contact form: progress, then success (no backend yet)          */
/* ------------------------------------------------------------------ */

export function setupForm(c: Conditions): Cleanup | void {
  const form = document.querySelector<HTMLFormElement>('[data-quote-form]');
  if (!form) return;
  const button = form.querySelector<HTMLButtonElement>('[data-quote-submit]');
  const progress = form.querySelector('[data-quote-progress]');
  const status = form.querySelector<HTMLElement>('[data-quote-status]');
  const setLabel = (text: string) => button?.querySelectorAll('.button__text').forEach((t) => (t.textContent = text));

  const onSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    if (!button || button.disabled) return;
    button.disabled = true;
    setLabel('Sending…');
    gsap
      .timeline()
      .fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: c.reduced ? 0.3 : 1.4, ease: c.reduced ? 'none' : 'hawk' })
      .call(() => {
        setLabel('Enquiry sent');
        if (status) status.textContent = 'THANK YOU. A PROJECT LEAD WILL REPLY WITHIN ONE WORKING DAY.';
      })
      .to(progress, { autoAlpha: 0, duration: 0.4, ease: 'none' });
  };
  form.addEventListener('submit', onSubmit);
  return () => form.removeEventListener('submit', onSubmit);
}

export { getLenis };
