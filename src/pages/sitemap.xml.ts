import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../lib/site';

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const GET: APIRoute = async () => {
  const services = await getCollection('services');
  const pages = await getCollection('pages');

  const serviceEntries = [...services]
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => ({
      loc: `${SITE.url}/${entry.data.slug}/`,
      lastmod: entry.data.updated,
    }));
  const pageEntries = pages.map((entry) => ({
    loc: `${SITE.url}/${entry.data.slug}/`,
    lastmod: entry.data.updated,
  }));
  const blogEntries = [
    { loc: `${SITE.url}/blog/`, lastmod: new Date().toISOString().slice(0, 10) },
    ... (await getCollection('blog'))
      .filter((entry) => !entry.data.draft)
      .map((entry) => ({
        loc: `${SITE.url}/blog/${entry.id}/`,
        lastmod: (entry.data.updatedAt ?? entry.data.publishedAt).toISOString().slice(0, 10),
      })),
  ];
  const contentEntries = [...serviceEntries, ...pageEntries, ...blogEntries];
  const latestUpdated =
    contentEntries
      .map((entry) => entry.lastmod)
      .sort()
      .at(-1) ?? new Date().toISOString().slice(0, 10);

  const urls = [{ loc: `${SITE.url}/`, lastmod: latestUpdated }, ...contentEntries];
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (url) =>
        `  <url>\n    <loc>${escapeXml(url.loc)}</loc>\n    <lastmod>${escapeXml(url.lastmod)}</lastmod>\n  </url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
