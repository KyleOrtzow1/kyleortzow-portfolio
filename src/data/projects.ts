import { getCollection } from 'astro:content';

/** Every project, in plate order. */
export async function getProjects() {
  return (await getCollection('projects')).sort((a, b) => a.data.plate - b.data.plate);
}

export const projectUrl = (id: string) => `/projects/${id}.html`;
