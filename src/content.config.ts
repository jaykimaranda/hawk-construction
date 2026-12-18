import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const sectors = ['Civic', 'Commercial', 'Residential', 'Civil', 'Retrofit'] as const;

/** Projects: one Markdown file each. The body holds the two "brief" paragraphs. */
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      number: z.string(), // "024"
      sector: z.enum(sectors),
      location: z.string(), // "Gastown, Vancouver"
      region: z.string(), // "VANCOUVER, BC" for card metadata
      year: z.number(),
      area: z.string(),
      material: z.string().optional(), // "MASS TIMBER"
      image: image(),
      imageAlt: z.string(),
      /** false = listed in the index only, no detail page yet */
      hasPage: z.boolean().default(true),
      featured: z.boolean().default(false),
      summary: z.string().optional(),
      client: z.string().optional(),
      delivery: z.string().optional(),
      scope: z.string().optional(), // short scope for the featured card
      designerLabel: z.enum(['Architect', 'Engineer']).default('Architect'),
      designer: z.string().optional(),
      duration: z.string().optional(),
      lede: z.string().optional(),
      gallery: z
        .array(z.object({ image: image(), alt: z.string(), caption: z.string() }))
        .default([]),
      stats: z
        .array(z.object({ value: z.string(), label: z.string() }))
        .default([]),
      next: reference('projects').optional(),
    }),
});

/** Services: one Markdown file each. */
const services = defineCollection({
  loader: glob({ base: './src/content/services', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(), // "Seismic retrofit"
      listTitle: z.string(), // "Renovation and seismic retrofit"
      number: z.string(), // "05"
      order: z.number(),
      teaser: z.string(), // one line for the services list
      summary: z.string(),
      image: image(),
      imageAlt: z.string(),
      scopeIntro: z.string(),
      scope: z.array(z.string()).length(6),
      compareHeading: z.string(),
      compareHighlight: z.enum(['gc', 'db', 'cm']).optional(),
      relatedHeading: z.string(),
      relatedCount: z.number(),
      related: z.array(
        z.object({
          project: reference('projects').optional(),
          title: z.string().optional(),
          meta: z.string(),
          image: image().optional(),
          imageAlt: z.string().optional(),
        }),
      ),
      faq: z.array(z.object({ question: z.string(), answer: z.string() })).min(1),
      ctaHeading: z.array(z.string()).length(2),
      ctaText: z.string(),
    }),
});

/** Leadership team on the About page. */
const team = defineCollection({
  loader: glob({ base: './src/content/team', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      role: z.string(),
      order: z.number(),
      photo: image(),
      photoAlt: z.string(),
    }),
});

/** Milestones on the About page. */
const milestones = defineCollection({
  loader: glob({ base: './src/content/milestones', pattern: '**/*.md' }),
  schema: z.object({
    year: z.string(),
    title: z.string(),
    text: z.string(),
    current: z.boolean().default(false),
  }),
});

/** Sector tiles on the Services page and filter labels on Projects. */
const sectorCollection = defineCollection({
  loader: glob({ base: './src/content/sectors', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      name: z.enum(sectors),
      order: z.number(),
      count: z.number(),
      text: z.string().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      showTile: z.boolean().default(true),
    }),
});

/** Client quotes. */
const testimonials = defineCollection({
  loader: glob({ base: './src/content/testimonials', pattern: '**/*.md' }),
  schema: z.object({
    quote: z.string(),
    name: z.string(),
    role: z.string(),
  }),
});

export const collections = {
  projects,
  services,
  team,
  milestones,
  sectors: sectorCollection,
  testimonials,
};
