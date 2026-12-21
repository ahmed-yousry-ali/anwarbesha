import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    h1: z.string(),
    description: z.string(),
    keyword: z.string(),
    slug: z.string(),
    order: z.number(),
    featured: z.boolean(),
    summary: z.string(),
    answer: z.string(),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).min(1),
    related: z.array(z.string()),
    image: z.object({ key: z.string(), alt: z.string() }).optional(),
    updated: z.string(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    h1: z.string(),
    description: z.string(),
    keyword: z.string(),
    slug: z.string(),
    updated: z.string(),
    answer: z.string().optional(),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
  }),
});

export const collections = { services, pages };
