import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    /** Plate number, and the order projects appear in. */
    plate: z.number(),
    year: z.number(),
    /** The few words under the project's name on the map. */
    note: z.string(),
    /** One or two sentences, shown on the homepage plate. */
    summary: z.string(),
    /** How to read the figure, where it needs saying. Shown only beside the figure. */
    key: z.string().optional(),
    /** Where the marker stands: a letter of "KyleOrtzow" by position from 0, and which end. */
    marker: z.object({ letter: z.number().min(0).max(9), side: z.enum(['top', 'bottom']) }),
    figure: z.enum(['search-loop', 'card-dots', 'islands', 'sync-dial']),
    tools: z.array(z.string()),
    /** Where to use the real thing. Shown on the homepage plate as well as the project's page. */
    live: z.object({ label: z.string(), href: z.string().url() }).optional(),
    links: z.array(z.object({ label: z.string(), href: z.string().url() })),
  }),
});

export const collections = { projects };
