import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  rmdirSync,
  statSync,
  symlinkSync,
  unlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import * as cheerio from 'cheerio';
import { copyTree } from './helpers/copy-tree';

const ORIGIN = 'https://anwarbesha.com';
const BUSINESS_ID = `${ORIGIN}/#business`;
const ALLOWED_SCHEMA_TYPES = [
  'LocalBusiness',
  'Service',
  'FAQPage',
  'BreadcrumbList',
  'WebSite',
  'Article',
];
const BANNED_SCHEMA_KEYS = [
  'aggregateRating',
  'review',
  'openingHours',
  'openingHoursSpecification',
  'streetAddress',
  'address',
  'price',
  'lowPrice',
  'highPrice',
  'priceSpecification',
  'offers',
];
const APPROVED_PRICE_RANGE = 'SAR 50+';
// Same editorial bans as tests/content.test.ts (claims, Egyptian Arabic, placeholders).
const BANNED =
  /(ضمان|مضمون|نضمن|سجل تجاري|اسم قانوني|أفضل شركة|افضل شركة|تقييم|نجوم|⭐|ريال|\[؟\]|عايز|عاوز|إزاي|ازاي|كده|كدا|أوي|بتاع|بتاعة|دلوقتي)/;

function walkFiles(dir: string, predicate: (file: string) => boolean): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, predicate));
    else if (predicate(full)) out.push(full.replaceAll('\\', '/'));
  }
  return out;
}

const allHtmlFiles = walkFiles('dist', (f) => f.endsWith('.html')).sort();
const indexFiles = allHtmlFiles.filter((f) => f.endsWith('/index.html'));
const routeOf = (file: string) =>
  '/' + file.replace(/^dist\//, '').replace(/index\.html$/, '');
const pages = indexFiles.map((file) => ({ file, route: routeOf(file) }));
const NOT_FOUND = 'dist/404.html';

const decodeRef = (ref: string) => {
  try {
    return decodeURIComponent(ref);
  } catch {
    return ref;
  }
};

/** Existing-file candidates in dist for a root-relative href/src (null = skip). */
function internalTargets(ref: string | undefined): string[] | null {
  if (!ref || !ref.startsWith('/') || ref.startsWith('//')) return null;
  const clean = decodeRef(ref.split('#')[0].split('?')[0]);
  if (!clean) return null;
  if (clean === '/') return ['dist/index.html'];
  const rel = clean.slice(1);
  if (clean.endsWith('/')) return [`dist/${rel}index.html`];
  return [`dist/${rel}`, `dist/${rel}/index.html`];
}

function targetExists(ref: string | undefined): boolean {
  const targets = internalTargets(ref);
  if (!targets) return true;
  return targets.some((target) => {
    try {
      return existsSync(target) && statSync(target).isFile();
    } catch {
      return false;
    }
  });
}

function bannedSchemaKeys(value: unknown, path: string, found: string[]): string[] {
  if (Array.isArray(value)) {
    value.forEach((item, i) => bannedSchemaKeys(item, `${path}[${i}]`, found));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (BANNED_SCHEMA_KEYS.includes(key)) found.push(`${path}.${key}`.replace(/^\./, ''));
      bannedSchemaKeys(child, `${path}.${key}`, found);
    }
  }
  return found;
}

function parseJsonLd($: cheerio.CheerioAPI, file: string): Record<string, any>[] {
  return $('script[type="application/ld+json"]')
    .map((_, el) => {
      const raw = $(el).text();
      try {
        return JSON.parse(raw);
      } catch (error) {
        throw new Error(`${file}: JSON-LD block does not parse: ${String(error)}`);
      }
    })
    .get() as Record<string, any>[];
}

function auditPageMetadata($: cheerio.CheerioAPI, route: string, indexable: boolean) {
  expect($('html').attr('lang'), `${route} html lang`).toBe('ar');
  expect($('html').attr('dir'), `${route} html dir`).toBe('rtl');
  expect($('h1').length, `${route} single h1`).toBe(1);

  const title = $('title').text().trim();
  expect(title.length, `${route} title missing/too short`).toBeGreaterThanOrEqual(35);
  expect(title.length, `${route} title too long`).toBeLessThanOrEqual(65);
  expect(title, `${route} title banned wording`).not.toMatch(BANNED);

  const description = ($('meta[name="description"]').attr('content') ?? '').trim();
  expect(description.length, `${route} description missing/too short`).toBeGreaterThanOrEqual(120);
  expect(description.length, `${route} description too long`).toBeLessThanOrEqual(160);
  expect(description, `${route} description banned wording`).not.toMatch(BANNED);

  const canonical = $('link[rel="canonical"]').attr('href') ?? '';
  expect(decodeRef(canonical), `${route} canonical`).toBe(`${ORIGIN}${route}`);
  expect(canonical.endsWith('/'), `${route} canonical trailing slash`).toBe(true);

  const robots = $('meta[name="robots"]').attr('content') ?? '';
  if (indexable) expect(robots, `${route} robots`).toBe('index,follow');
  else expect(robots, `${route} robots`).toContain('noindex');

  const ogTitle = $('meta[property="og:title"]').attr('content') ?? '';
  const ogDescription = $('meta[property="og:description"]').attr('content') ?? '';
  const ogUrl = $('meta[property="og:url"]').attr('content') ?? '';
  const ogImage = $('meta[property="og:image"]').attr('content') ?? '';
  expect(ogTitle, `${route} og:title`).toBe(title);
  expect(ogDescription, `${route} og:description`).toBe(description);
  expect(ogUrl, `${route} og:url`).toBe(canonical);
  expect(ogImage.startsWith(`${ORIGIN}/`), `${route} og:image absolute`).toBe(true);
  const ogImagePath = decodeRef(ogImage.slice(ORIGIN.length).split(/[?#]/)[0]);
  expect(
    existsSync(`dist/${ogImagePath.replace(/^\//, '')}`),
    `${route} og:image file exists in dist`,
  ).toBe(true);

  const skip = $('a.skip-link');
  expect(skip.length, `${route} skip link count`).toBe(1);
  expect(skip.attr('href'), `${route} skip link target`).toBe('#main-content');
  expect($('#main-content').length, `${route} skip link target exists`).toBe(1);
}

describe('SEO audit: every built indexable page', () => {
  it('builds 22 indexable pages plus 404.html', () => {
    expect(indexFiles).toHaveLength(22);
    expect(existsSync(NOT_FOUND)).toBe(true);
    expect(allHtmlFiles).toHaveLength(23);
  });

  it('has unique titles and descriptions across the whole build', () => {
    const titles: string[] = [];
    const descriptions: string[] = [];
    for (const file of allHtmlFiles) {
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      titles.push($('title').text().trim());
      descriptions.push(($('meta[name="description"]').attr('content') ?? '').trim());
    }
    expect(titles.every((t) => t.length > 0)).toBe(true);
    expect(descriptions.every((d) => d.length > 0)).toBe(true);
    expect(new Set(titles).size, 'duplicate titles').toBe(allHtmlFiles.length);
    expect(new Set(descriptions).size, 'duplicate descriptions').toBe(allHtmlFiles.length);
  });

  it.each(pages)('$route: lang/dir, single h1, metadata, canonical, OG and skip link', ({ file, route }) => {
    const $ = cheerio.load(readFileSync(file, 'utf8'));
    auditPageMetadata($, route, true);
  });

  it('404.html stays noindex and still carries complete metadata', () => {
    const $ = cheerio.load(readFileSync(NOT_FOUND, 'utf8'));
    expect($('meta[name="robots"]').attr('content')).toContain('noindex');
    auditPageMetadata($, '/404/', false);
  });
});

describe('SEO audit: built HTML and CSS hygiene', () => {
  it('has no http://, localhost, Google Fonts or wp-content links in any built HTML', () => {
    for (const file of allHtmlFiles) {
      const html = readFileSync(file, 'utf8');
      expect(html, `${file} http://`).not.toMatch(/http:\/\//i);
      expect(html, `${file} localhost`).not.toMatch(/localhost/i);
      expect(html, `${file} Google Fonts`).not.toMatch(
        /fonts\.googleapis\.com|fonts\.gstatic\.com/i,
      );
      const $ = cheerio.load(html);
      $('[href], [src]').each((_, el) => {
        const value = `${$(el).attr('href') ?? ''} ${$(el).attr('src') ?? ''}`;
        expect(value, `${file} wp-content reference`).not.toMatch(/wp-content/i);
      });
    }
  });

  it('has no http://, localhost or Google Fonts in any built stylesheet', () => {
    const cssFiles = walkFiles('dist', (f) => f.endsWith('.css'));
    expect(cssFiles.length).toBeGreaterThan(0);
    for (const file of cssFiles) {
      const css = readFileSync(file, 'utf8');
      expect(css, `${file} http://`).not.toMatch(/http:\/\//i);
      expect(css, `${file} localhost`).not.toMatch(/localhost/i);
      expect(css, `${file} Google Fonts`).not.toMatch(
        /fonts\.googleapis\.com|fonts\.gstatic\.com/i,
      );
    }
  });

  it('ships a brand favicon.svg in public and dist', () => {
    expect(existsSync('public/favicon.svg'), 'public/favicon.svg missing').toBe(true);
    expect(existsSync('dist/favicon.svg'), 'dist/favicon.svg missing').toBe(true);
    const svg = readFileSync('public/favicon.svg', 'utf8');
    expect(svg).toMatch(/<svg[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    expect(svg).toContain('viewBox');
    expect(svg).toMatch(/#2457E6/i);
    expect(svg).not.toMatch(/<image|xlink:href|href="https?:/i);
  });
});

describe('SEO audit: internal links and crawl graph', () => {
  it('resolves every internal href/src to a real file in dist', () => {
    let checked = 0;
    for (const file of allHtmlFiles) {
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      $('[href^="/"], [src^="/"]').each((_, el) => {
        const ref = $(el).attr('href') ?? $(el).attr('src');
        if (!ref || ref.startsWith('//')) return;
        checked++;
        expect(targetExists(ref), `${file} -> broken internal ref ${ref}`).toBe(true);
      });
    }
    expect(checked).toBeGreaterThan(100);
  });

  it('crawling from / reaches all 21 other pages (no orphans)', () => {
    const routes = new Set(pages.map((p) => p.route));
    expect(routes.size).toBe(22);
    const visited = new Set<string>(['/']);
    const queue = ['/'];
    while (queue.length > 0) {
      const route = queue.shift()!;
      const file = route === '/' ? 'dist/index.html' : `dist${route}index.html`;
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      $('a[href^="/"]').each((_, el) => {
        const href = decodeRef($(el).attr('href') ?? '');
        const path = href.split('#')[0].split('?')[0];
        if (!routes.has(path) || visited.has(path)) return;
        visited.add(path);
        queue.push(path);
      });
    }
    for (const page of pages) {
      expect(visited.has(page.route), `orphan page not linked from /: ${page.route}`).toBe(true);
    }
    expect(visited.size).toBe(22);
  });
});

describe('SEO audit: images', () => {
  // Production currently ships 0 <img> until the owner's real assets arrive;
  // tests/media-fixture.test.ts builds a populated fixture and proves this same
  // contract over 25+ images. Every image that does ship must satisfy it here.
  it('gives every built img alt, width, height, loading and a local existing source', () => {
    let total = 0;
    for (const file of allHtmlFiles) {
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      $('img').each((_, el) => {
        total++;
        const img = $(el);
        const where = `${file} <img src="${img.attr('src') ?? ''}">`;
        expect((img.attr('alt') ?? '').trim().length, `${where} alt`).toBeGreaterThan(0);
        expect(Number(img.attr('width')), `${where} width`).toBeGreaterThan(0);
        expect(Number(img.attr('height')), `${where} height`).toBeGreaterThan(0);
        expect(['lazy', 'eager'], `${where} loading`).toContain(img.attr('loading'));
        const src = img.attr('src') ?? '';
        expect(src, `${where} local src`).toMatch(/^\/(?!\/)/);
        expect(targetExists(src), `${where} src exists in dist`).toBe(true);
        const srcset = img.attr('srcset');
        if (srcset) {
          for (const candidate of srcset.split(',')) {
            const url = candidate.trim().split(/\s+/)[0];
            if (!url) continue;
            expect(url, `${where} local srcset`).toMatch(/^\/(?!\/)/);
            expect(targetExists(url), `${where} srcset exists in dist`).toBe(true);
          }
        }
      });
    }
    expect(total).toBeGreaterThanOrEqual(0);
  });
});

describe('SEO audit: JSON-LD', () => {
  it('every block has schema.org context and only allowed top-level types', () => {
    for (const file of allHtmlFiles) {
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      const blocks = parseJsonLd($, file);
      expect(blocks.length, `${file} JSON-LD block count`).toBeGreaterThan(0);
      for (const block of blocks) {
        expect(block['@context'], `${file} @context`).toBe('https://schema.org');
        expect(ALLOWED_SCHEMA_TYPES, `${file} @type ${block['@type']}`).toContain(
          block['@type'],
        );
      }
    }
  });

  it('emits exactly one LocalBusiness per page with the shared @id', () => {
    for (const file of allHtmlFiles) {
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      const blocks = parseJsonLd($, file);
      const businesses = blocks.filter((block) => block['@type'] === 'LocalBusiness');
      expect(businesses.length, `${file} LocalBusiness count`).toBe(1);
      expect(businesses[0]['@id'], `${file} LocalBusiness @id`).toBe(BUSINESS_ID);
    }
  });

  it('never emits banned schema keys and only allows the approved priceRange on LocalBusiness', () => {
    for (const file of allHtmlFiles) {
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      for (const block of parseJsonLd($, file)) {
        expect(bannedSchemaKeys(block, '', []), `${file} banned schema keys`).toEqual([]);
        if (block['@type'] === 'LocalBusiness') {
          expect(block.priceRange, `${file} LocalBusiness priceRange`).toBe(APPROVED_PRICE_RANGE);
        } else {
          expect(block, `${file} priceRange outside LocalBusiness`).not.toHaveProperty('priceRange');
        }
      }
    }
  });
});

describe('SEO audit: analytics default build', () => {
  it('ships no executable JavaScript except JSON-LD and the home video play handler', () => {
    for (const file of allHtmlFiles) {
      const html = readFileSync(file, 'utf8');
      const $ = cheerio.load(html);
      $('script').each((_, el) => {
        const type = $(el).attr('type');
        const isWorkPlayer = $(el).attr('data-work-player') !== undefined;
        if (isWorkPlayer) {
          expect(file, `${file} video handler must only ship on the home page`).toBe(
            'dist/index.html',
          );
        }
        expect(
          type === 'application/ld+json' || isWorkPlayer,
          `${file} unexpected executable script in default build`,
        ).toBe(true);
      });
      expect(html, `${file} analytics leak`).not.toMatch(
        /googletagmanager\.com|gtag\(|google-analytics\.com/,
      );
    }
    const home = cheerio.load(readFileSync('dist/index.html', 'utf8'));
    expect(home('script[data-work-player]').length).toBe(1);
  });
});

describe('SEO audit: Analytics hook renders only with PUBLIC_GA4_ID', () => {
  const repoRoot = process.cwd();
  let fixtureRoot = '';
  let indexHtml = '';

  beforeAll(() => {
    fixtureRoot = mkdtempSync(join(tmpdir(), 'anwarbesha-analytics-'));
    for (const item of ['src', 'public', 'package.json', 'astro.config.mjs', 'tsconfig.json']) {
      copyTree(join(repoRoot, item), join(fixtureRoot, item));
    }
    symlinkSync(
      join(repoRoot, 'node_modules'),
      join(fixtureRoot, 'node_modules'),
      process.platform === 'win32' ? 'junction' : 'dir',
    );
    const result = spawnSync(
      process.execPath,
      [join(repoRoot, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build'],
      {
        cwd: fixtureRoot,
        env: {
          ...process.env,
          PUBLIC_GA4_ID: 'G-TEST12345',
          PUBLIC_PREVIEW: 'false',
        },
        encoding: 'utf8',
        timeout: 60000,
      },
    );
    if (result.status !== 0) {
      throw new Error(
        `Analytics fixture build failed (${result.status}): ${result.stderr ?? ''}`,
      );
    }
    indexHtml = readFileSync(join(fixtureRoot, 'dist', 'index.html'), 'utf8');
  }, 60000);

  afterAll(() => {
    if (!fixtureRoot) return;
    try {
      const link = join(fixtureRoot, 'node_modules');
      if (existsSync(link)) {
        if (process.platform === 'win32') rmdirSync(link);
        else unlinkSync(link);
      }
    } finally {
      rmSync(fixtureRoot, { recursive: true, force: true, maxRetries: 3 });
    }
  });

  it('renders gtag.js with the configured GA4 id and config call', () => {
    const $ = cheerio.load(indexHtml);
    const external = $('script[src]')
      .map((_, el) => $(el).attr('src'))
      .get();
    expect(external).toContain('https://www.googletagmanager.com/gtag/js?id=G-TEST12345');
    const inline = $('script:not([src])')
      .map((_, el) => $(el).html() ?? '')
      .get()
      .join('\n');
    expect(inline).toMatch(/gtag\(\s*['"]config['"]\s*,\s*['"]G-TEST12345['"]/);
    expect(inline).toContain('dataLayer');
  });

  it('tracks clicks on [data-cta] as whatsapp_click and call_click events', () => {
    const $ = cheerio.load(indexHtml);
    const inline = $('script:not([src])')
      .map((_, el) => $(el).html() ?? '')
      .get()
      .join('\n');
    expect(inline).toMatch(/data-cta(?!-source)/);
    expect(inline).toContain('whatsapp_click');
    expect(inline).toContain('call_click');
    expect(inline).toMatch(/addEventListener\(\s*['"]click['"]/);
    expect(inline).toMatch(/gtag\(\s*['"]event['"]\s*,/);
    // sanity: the opt-in build still emits the normal JSON-LD
    expect($('script[type="application/ld+json"]').length).toBeGreaterThan(0);
    // fixture sanity guard: the temp build wrote pages under the temp root only
    expect(existsSync(join(fixtureRoot, 'dist', 'index.html'))).toBe(true);
  });
});
