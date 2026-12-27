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

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(10),
    description: z.string().min(40),
    primaryKeyword: z.string().min(2),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    author: z.string().default('أنوار بيشة'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { services, pages, blog };
