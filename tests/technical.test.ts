import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';

const read = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : '');

const PAGE_SLUGS = [
  'تنظيف-مكيفات-ببيشة',
  'تنظيف-كنب-ببيشة',
  'مكافحة-حشرات-ببيشة',
  'تنظيف-مجالس-ببيشة',
  'تنظيف-منازل-ببيشة',
  'تنظيف-سجاد-ببيشة',
  'تنظيف-خزانات-ببيشة',
  'تسليك-مجاري-ببيشة',
  'جلي-رخام-ببيشة',
  'تنظيف-مطابخ-ببيشة',
  'تنظيف-بعد-البناء-ببيشة',
  'تنظيف-ستائر-ومراتب-ببيشة',
  'تنظيف-واجهات-ببيشة',
  'تنظيف-المنشآت-ببيشة',
  'من-نحن',
  'تواصل',
  'سياسة-الخصوصية',
  'blog',
  'blog/home-cleaning-company-bisha',
  'blog/ramadan-home-cleaning-plan-bisha',
  'blog/when-ac-needs-deep-clean',
];

describe('robots.txt', () => {
  it('is built with allow-all and the sitemap URL', () => {
    expect(existsSync('dist/robots.txt')).toBe(true);
    const robots = read('dist/robots.txt');
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://anwarbesha.com/sitemap.xml');
  });
});

describe('sitemap.xml', () => {
  it('is built with 22 trailing-slash <loc> entries and no 404', () => {
    expect(existsSync('dist/sitemap.xml')).toBe(true);
    const xml = read('dist/sitemap.xml');
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    expect(locs).toHaveLength(22);
    expect(new Set(locs).size).toBe(22);
    expect(xml).not.toContain('404');
    const expected = [
      'https://anwarbesha.com/',
      ...PAGE_SLUGS.map((slug) => `https://anwarbesha.com/${slug}/`),
    ];
    expect([...locs].sort()).toEqual([...expected].sort());
    for (const loc of locs) {
      expect(loc.startsWith('https://anwarbesha.com/')).toBe(true);
      expect(loc.endsWith('/')).toBe(true);
    }
  });

  it('points every <loc> at a built HTML file and carries a lastmod date', () => {
    const xml = read('dist/sitemap.xml');
    const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
    expect(blocks).toHaveLength(22);
    for (const block of blocks) {
      const loc = block.match(/<loc>([^<]+)<\/loc>/)![1].trim();
      expect(block).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
      const pathname = decodeURIComponent(new URL(loc).pathname);
      const slug = pathname.replace(/^\/|\/$/g, '');
      const file = slug === '' ? 'dist/index.html' : `dist/${slug}/index.html`;
      expect(existsSync(file), `sitemap loc ${loc} has no built file`).toBe(true);
    }
  });
});

describe('404 page', () => {
  it('is built with BaseLayout, noindex, Arabic copy and links to home and services', () => {
    expect(existsSync('dist/404.html')).toBe(true);
    const html = read('dist/404.html');
    const $ = cheerio.load(html);
    expect($('html').attr('lang')).toBe('ar');
    expect($('html').attr('dir')).toBe('rtl');
    expect($('meta[name="robots"]').attr('content')).toContain('noindex');
    expect($('header').length).toBe(1);
    expect($('footer').length).toBe(1);
    expect($('h1').length).toBe(1);
    const text = $('main').text().replace(/\s+/g, ' ').trim();
    expect(text.length).toBeGreaterThan(20);
    expect(text).toMatch(/[\u0600-\u06FF]/);
    expect(text).not.toMatch(/ضمان|مضمون|نضمن|\[؟\]/);
    const hrefs = $('main a[href]')
      .map((_, a) => decodeURIComponent($(a).attr('href') ?? ''))
      .get();
    expect(hrefs).toContain('/');
    expect(hrefs).toContain('/#services');
    expect(hrefs.some((href) => PAGE_SLUGS.slice(0, 14).some((slug) => href === `/${slug}/`))).toBe(true);
  });
});

describe('_headers', () => {
  it('is built with security headers and immutable cache for hashed assets', () => {
    expect(existsSync('dist/_headers')).toBe(true);
    const headers = read('dist/_headers');
    expect(headers).toContain('/*');
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headers).toContain('X-Frame-Options: DENY');
    expect(headers).toContain('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    expect(headers).toContain('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    expect(headers).toMatch(/https:\/\/:project\.pages\.dev\/\*[\r\n]+\s+X-Robots-Tag: noindex/);
    expect(headers).toMatch(/https:\/\/:version\.:project\.pages\.dev\/\*[\r\n]+\s+X-Robots-Tag: noindex/);
    expect(headers).toMatch(/\/_astro\/\*[\r\n]+\s+Cache-Control: public, max-age=31536000, immutable/);
  });
});

describe('repository hygiene', () => {
  it('ignores local brainstorm/design scratch dirs and requires a private deploy repo', () => {
    const ignore = read('.gitignore');
    expect(ignore).toMatch(/^\.superpowers\/$/m);
    expect(ignore).toMatch(/^\.impeccable\/$/m);
    const deploy = read('docs/deploy/cloudflare.md');
    expect(deploy).toContain('**خاصاً (Private)**');
    for (const internal of ['docs/superpowers/', 'PRODUCT.md', '.superpowers/', '.impeccable/']) {
      expect(deploy).toContain(internal);
    }
  });
});

describe('llms.txt', () => {
  it('is built with the business name, area, phone and main links', () => {
    expect(existsSync('dist/llms.txt')).toBe(true);
    const llms = read('dist/llms.txt');
    expect(llms).toContain('أنوار بيشة');
    expect(llms).toContain('بيشة وجميع مراكزها وما حولها');
    expect(llms).toContain('0532406861');
    expect(llms).toContain('https://anwarbesha.com/');
    expect(llms).toContain('https://anwarbesha.com/تنظيف-مكيفات-ببيشة/');
    expect(llms).toContain('https://anwarbesha.com/سياسة-الخصوصية/');
    expect(llms).not.toMatch(/\[؟\]/);
  });

  it('follows the llms.txt format: H1 on one line and Markdown links', () => {
    const llms = read('dist/llms.txt').replace(/^\uFEFF/, '');
    expect(llms).toMatch(/^# .+/m);
    const links = llms.match(/\[[^\]\r\n]+\]\([^)\r\n]+\)/g) ?? [];
    expect(links.length).toBeGreaterThanOrEqual(17);
    expect(links).toContain('[تنظيف مكيفات ببيشة](https://anwarbesha.com/تنظيف-مكيفات-ببيشة/)');
    expect(llms.trim().length).toBeGreaterThanOrEqual(50);
  });
});
