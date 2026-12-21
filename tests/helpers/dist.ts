import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';

export const pagePath = (slug: string) =>
  slug === '' ? 'dist/index.html' : `dist/${slug}/index.html`;
export const load = (slug: string) => cheerio.load(readFileSync(pagePath(slug), 'utf8'));
export const mainText = (slug: string) =>
  load(slug)('main').text().replace(/\s+/g, ' ').trim();
export const words = (text: string) =>
  text.split(/\s+/).filter((w) => /[\u0600-\u06FFA-Za-z0-9]/.test(w)).length;
