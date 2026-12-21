import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { load, mainText, pagePath, words } from './helpers/dist';

const BANNED =
  /(ضمان|مضمون|نضمن|أفضل شركة|افضل شركة|تقييم|نجوم|⭐|ريال|سنوات الخبرة|\[؟\]|عايز|عاوز|إزاي|ازاي|كده|كدا|أوي|بتاع|بتاعة|دلوقتي)/;

const SERVICES_DIR = 'src/content/services';

function readServiceMeta(file: string) {
  const raw = readFileSync(join(SERVICES_DIR, file), 'utf8');
  const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const str = (key: string) =>
    fm.match(new RegExp(`^${key}:\\s*"(.+)"\\s*$`, 'm'))?.[1] ?? '';
  const relatedBlock =
    fm.match(/^related:\s*\r?\n((?:\s+-\s+.*\r?\n?)+)/m)?.[1] ?? '';
  const related = [...relatedBlock.matchAll(/-\s+"?([^"\r\n]+)"?/g)].map((m) =>
    m[1].trim(),
  );
  return { slug: str('slug'), h1: str('h1'), related };
}

const SERVICE_META: Record<string, ReturnType<typeof readServiceMeta>> =
  Object.fromEntries(
    readdirSync(SERVICES_DIR)
      .filter((f) => f.endsWith('.md'))
      .map((f) => {
        const meta = readServiceMeta(f);
        return [meta.slug, meta];
      }),
  );

const PRIORITY_SERVICES = [
  'تنظيف-مكيفات-ببيشة',
  'تنظيف-كنب-ببيشة',
  'مكافحة-حشرات-ببيشة',
  'تنظيف-مجالس-ببيشة',
  'تنظيف-منازل-ببيشة',
];

const MIN_FAQS: Record<string, number> = {
  'تنظيف-مكيفات-ببيشة': 6,
  'تنظيف-كنب-ببيشة': 5,
  'مكافحة-حشرات-ببيشة': 5,
  'تنظيف-مجالس-ببيشة': 5,
  'تنظيف-منازل-ببيشة': 5,
};

describe.each(PRIORITY_SERVICES)('priority service page: %s', (slug) => {
  it('has a built page with the frontmatter h1, canonical, 700+ words and no banned words', () => {
    expect(existsSync(pagePath(slug)), `missing built page for ${slug}`).toBe(true);
    const meta = SERVICE_META[slug];
    expect(meta?.h1).toBeTruthy();
    const $ = load(slug);
    expect($('h1').length).toBe(1);
    expect($('h1').text().trim()).toBe(meta.h1);
    expect($('link[rel="canonical"]').attr('href')).toBe(
      'https://anwarbesha.com/' + slug + '/',
    );
    expect(words(mainText(slug))).toBeGreaterThanOrEqual(700);
    expect(mainText(slug)).not.toMatch(BANNED);
    expect($('title').text()).toContain(meta.h1);
  });

  it('has the minimum FAQs, 3+ internal links in main and a built page for every related slug', () => {
    const meta = SERVICE_META[slug];
    expect(meta?.related.length ?? 0).toBeGreaterThanOrEqual(3);
    const $ = load(slug);
    expect($('main details').length).toBeGreaterThanOrEqual(MIN_FAQS[slug]);
    const links = $('main a[href^="/"]')
      .map((_, a) => $(a).attr('href'))
      .get();
    expect(new Set(links).size).toBeGreaterThanOrEqual(3);
    for (const target of meta.related) {
      expect(existsSync(pagePath(target)), `missing related page ${target}`).toBe(true);
    }
  });
});

describe('service page: تنظيف-مكيفات-ببيشة', () => {
  const slug = 'تنظيف-مكيفات-ببيشة';
  it('has one h1, keyword, canonical and enough words', () => {
    const $ = load(slug);
    expect($('h1').length).toBe(1);
    expect($('h1').text().trim()).toBe('تنظيف مكيفات ببيشة');
    expect($('title').text()).toContain('تنظيف مكيفات ببيشة');
    expect($('link[rel="canonical"]').attr('href')).toBe(
      'https://anwarbesha.com/' + slug + '/',
    );
    expect(words(mainText(slug))).toBeGreaterThanOrEqual(700);
    expect(mainText(slug)).not.toMatch(BANNED);
    expect(mainText(slug).slice(0, 220)).toContain('تنظيف مكيفات ببيشة');
  });
  it('has 5+ FAQs and 3+ internal links in main content', () => {
    const $ = load(slug);
    expect($('main details').length).toBeGreaterThanOrEqual(5);
    const links = $('main a[href^="/"]')
      .map((_, a) => $(a).attr('href'))
      .get();
    expect(new Set(links).size).toBeGreaterThanOrEqual(3);
  });
});

const STATIC_PAGES = [
  { slug: 'من-نحن', h1: 'من نحن', title: 'من نحن | أنوار بيشة لخدمات التنظيف في بيشة', minWords: 400 },
  { slug: 'تواصل', h1: 'تواصل معنا', title: 'تواصل معنا | أنوار بيشة لخدمات التنظيف ببيشة', minWords: 200 },
];

describe.each(STATIC_PAGES)('static page: $slug', ({ slug, h1, title, minWords }) => {
  it('has one h1, exact title, canonical, enough words, no banned claims and 4+ FAQs', () => {
    const $ = load(slug);
    expect($('h1').length).toBe(1);
    expect($('h1').text().trim()).toBe(h1);
    expect($('title').text()).toBe(title);
    expect($('link[rel="canonical"]').attr('href')).toBe('https://anwarbesha.com/' + slug + '/');
    expect(words(mainText(slug))).toBeGreaterThanOrEqual(minWords);
    expect(mainText(slug)).not.toMatch(BANNED);
    expect($('main details').length).toBeGreaterThanOrEqual(4);
    const links = $('main a[href^="/"]')
      .map((_, a) => $(a).attr('href'))
      .get();
    expect(new Set(links).size).toBeGreaterThanOrEqual(3);
  });
});

describe('contact page actions', () => {
  it('shows at least two WhatsApp buttons and a call button inside main', () => {
    const $ = load('تواصل');
    expect($('main a[data-cta="whatsapp"]').length).toBeGreaterThanOrEqual(2);
    expect($('main a[data-cta="call"]').length).toBeGreaterThanOrEqual(1);
  });
});
