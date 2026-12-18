# HAWK Construction website

Astro 7.5 + Tailwind 4.3 (BEM components in `@layer components`) with GSAP + ScrollTrigger + Lenis motion.

- Content lives in Markdown collections under `src/content/` (projects, services, team, milestones, sectors, testimonials). Sanity comes later.
- Motion lives in `src/scripts/motion/` (loader, page transitions, cursor, scroll reveals, pinned process and gallery, filters, FAQ, form).
- Astro 7 needs Node 22.23.4+; a local `node@24` devDependency is used by the npm scripts.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check && astro build
```
