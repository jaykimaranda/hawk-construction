import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

/** Total projects shown in counts across the site ("All projects (24)"). */
export const PROJECT_TOTAL = 24;

/** All projects, newest number first. */
export async function getProjects() {
  const all = await getCollection('projects');
  return all.sort((a, b) => Number(b.data.number) - Number(a.data.number));
}

/** Projects that have a detail page, in number order (newest first). */
export async function getProjectPages() {
  return (await getProjects()).filter((p) => p.data.hasPage);
}

export async function getProjectsById(ids: string[]) {
  const entries = await Promise.all(ids.map((id) => getEntry('projects', id)));
  return entries.filter((e): e is CollectionEntry<'projects'> => Boolean(e));
}

export async function getServices() {
  return (await getCollection('services')).sort((a, b) => a.data.order - b.data.order);
}

export async function getSectors() {
  return (await getCollection('sectors')).sort((a, b) => a.data.order - b.data.order);
}

/** Rows for the dark services list. */
export async function getServiceRows() {
  return (await getServices()).map((s) => ({
    number: s.data.number,
    title: s.data.listTitle,
    text: s.data.teaser,
    href: `/services/${s.id}/`,
    image: s.data.image,
    imageAlt: s.data.imageAlt,
  }));
}
