import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { load, mainText, pagePath, words } from './helpers/dist';

const BANNED =
  /(ضمان|مضمون|نضمن|سجل تجاري|اسم قانوني|أفضل شركة|افضل شركة|تقييم|نجوم|⭐|ريال|\[؟\]|عايز|عاوز|إزاي|ازاي|كده|كدا|أوي|بتاع|بتاعة|دلوقتي)/;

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
  return {
    slug: str('slug'),
    h1: str('h1'),
    title: str('title'),
    description: str('description'),
    keyword: str('keyword'),
    related,
  };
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

const REQUIRED_SERVICES = [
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
];

const MIN_FAQS: Record<string, number> = {
  'تنظيف-مكيفات-ببيشة': 6,
  'تنظيف-كنب-ببيشة': 5,
  'مكافحة-حشرات-ببيشة': 5,
  'تنظيف-مجالس-ببيشة': 5,
  'تنظيف-منازل-ببيشة': 5,
  'تنظيف-سجاد-ببيشة': 4,
  'تنظيف-خزانات-ببيشة': 4,
  'تسليك-مجاري-ببيشة': 4,
  'جلي-رخام-ببيشة': 4,
  'تنظيف-مطابخ-ببيشة': 4,
  'تنظيف-بعد-البناء-ببيشة': 4,
  'تنظيف-ستائر-ومراتب-ببيشة': 4,
  'تنظيف-واجهات-ببيشة': 4,
  'تنظيف-المنشآت-ببيشة': 4,
};

const EXPECTED_RELATED: Record<string, string[]> = {
  'تنظيف-سجاد-ببيشة': [
    'تنظيف-كنب-ببيشة',
    'تنظيف-مجالس-ببيشة',
    'تنظيف-منازل-ببيشة',
  ],
  'تنظيف-خزانات-ببيشة': [
    'تنظيف-منازل-ببيشة',
    'تنظيف-مطابخ-ببيشة',
    'مكافحة-حشرات-ببيشة',
  ],
  'تسليك-مجاري-ببيشة': [
    'تنظيف-منازل-ببيشة',
    'تنظيف-مطابخ-ببيشة',
    'تنظيف-المنشآت-ببيشة',
  ],
  'جلي-رخام-ببيشة': [
    'تنظيف-منازل-ببيشة',
    'تنظيف-بعد-البناء-ببيشة',
    'تنظيف-المنشآت-ببيشة',
  ],
  'تنظيف-مطابخ-ببيشة': [
    'تنظيف-منازل-ببيشة',
    'تنظيف-بعد-البناء-ببيشة',
    'تنظيف-المنشآت-ببيشة',
  ],
  'تنظيف-بعد-البناء-ببيشة': [
    'تنظيف-منازل-ببيشة',
    'جلي-رخام-ببيشة',
    'تنظيف-واجهات-ببيشة',
  ],
  'تنظيف-ستائر-ومراتب-ببيشة': [
    'تنظيف-كنب-ببيشة',
    'تنظيف-مجالس-ببيشة',
    'تنظيف-منازل-ببيشة',
  ],
  'تنظيف-واجهات-ببيشة': [
    'تنظيف-بعد-البناء-ببيشة',
    'تنظيف-المنشآت-ببيشة',
    'تنظيف-منازل-ببيشة',
  ],
  'تنظيف-المنشآت-ببيشة': [
    'مكافحة-حشرات-ببيشة',
    'تنظيف-منازل-ببيشة',
    'تنظيف-واجهات-ببيشة',
  ],
};

const internalLinks = (slug: string) => {
  const $ = load(slug);
  return [...new Set(
    $('main a[href^="/"]')
      .map((_, a) => decodeURIComponent($(a).attr('href') ?? ''))
      .get(),
  )];
};

describe('all fourteen service pages exist with unique metadata', () => {
  it('has a content file and built page for every required service', () => {
    for (const slug of REQUIRED_SERVICES) {
      expect(SERVICE_META[slug], `missing content file for ${slug}`).toBeTruthy();
      expect(existsSync(pagePath(slug)), `missing built page for ${slug}`).toBe(true);
    }
    const titles = REQUIRED_SERVICES.map((s) => SERVICE_META[s].title);
    const descriptions = REQUIRED_SERVICES.map((s) => SERVICE_META[s].description);
    expect(new Set(titles).size).toBe(REQUIRED_SERVICES.length);
    expect(new Set(descriptions).size).toBe(REQUIRED_SERVICES.length);
  });
});

describe.each(REQUIRED_SERVICES)('service page: %s', (slug) => {
  it('has a built page with the frontmatter h1, canonical, 700+ words and no banned words', () => {
    expect(existsSync(pagePath(slug)), `missing built page for ${slug}`).toBe(true);
    const meta = SERVICE_META[slug];
    expect(meta?.h1).toBeTruthy();
    expect(meta?.title.length).toBeGreaterThanOrEqual(35);
    expect(meta?.title.length).toBeLessThanOrEqual(65);
    expect(meta?.description.length).toBeGreaterThanOrEqual(120);
    expect(meta?.description.length).toBeLessThanOrEqual(160);
    const $ = load(slug);
    expect($('h1').length).toBe(1);
    expect($('h1').text().trim()).toBe(meta.h1);
    expect($('link[rel="canonical"]').attr('href')).toBe(
      'https://anwarbesha.com/' + slug + '/',
    );
    expect(words(mainText(slug))).toBeGreaterThanOrEqual(700);
    expect(mainText(slug)).not.toMatch(BANNED);
    expect($('title').text()).toBe(meta.title);
    expect(
      meta.title.includes(meta.h1) || meta.title.includes(meta.keyword),
      `title for ${slug} should contain its h1 or keyword`,
    ).toBe(true);
    expect($('meta[name="description"]').attr('content')).toBe(meta.description);
  });

  it('has the minimum FAQs, 3+ internal links in main and a built page for every related slug', () => {
    const meta = SERVICE_META[slug];
    expect(meta?.related.length ?? 0).toBeGreaterThanOrEqual(3);
    const $ = load(slug);
    expect($('main details').length).toBeGreaterThanOrEqual(MIN_FAQS[slug]);
    const links = internalLinks(slug);
    expect(links.length).toBeGreaterThanOrEqual(3);
    expect(links).toContain('/');
    expect(links).toContain('/تواصل/');
    for (const target of meta.related) {
      expect(existsSync(pagePath(target)), `missing related page ${target}`).toBe(true);
    }
    if (EXPECTED_RELATED[slug]) {
      expect(meta.related).toEqual(EXPECTED_RELATED[slug]);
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

describe('privacy page', () => {
  it('has one h1, exact title, canonical, enough words and no banned claims', () => {
    const slug = 'سياسة-الخصوصية';
    const $ = load(slug);
    expect($('h1').length).toBe(1);
    expect($('h1').text().trim()).toBe('سياسة الخصوصية');
    expect($('title').text()).toBe('سياسة الخصوصية | أنوار بيشة لخدمات التنظيف ببيشة');
    expect($('link[rel="canonical"]').attr('href')).toBe('https://anwarbesha.com/' + slug + '/');
    expect(words(mainText(slug))).toBeGreaterThanOrEqual(250);
    expect(mainText(slug)).not.toMatch(BANNED);
    const hrefs = $('main a[href]')
      .map((_, a) => decodeURIComponent($(a).attr('href') ?? ''))
      .get();
    expect(hrefs).toContain('/تواصل/');
  });
});

const STARTING_PRICES: Record<string, string> = {
  'تنظيف-مكيفات-ببيشة': 'تبدأ أسعار تنظيف المكيفات في بيشة من 50 ر.س',
  'تنظيف-كنب-ببيشة': 'تبدأ أسعار تنظيف الكنب في بيشة من 150 ر.س',
  'تنظيف-مجالس-ببيشة': 'تبدأ أسعار تنظيف المجالس في بيشة من 150 ر.س',
  'تنظيف-منازل-ببيشة': 'تبدأ أسعار تنظيف المنازل في بيشة من 250 ر.س',
  'تنظيف-سجاد-ببيشة': 'تبدأ أسعار تنظيف السجاد والموكيت في بيشة من 150 ر.س',
  'تنظيف-خزانات-ببيشة': 'تبدأ أسعار تنظيف خزانات المياه في بيشة من 150 ر.س',
};

const OTHER_SERVICES = [
  'مكافحة-حشرات-ببيشة',
  'تنظيف-مطابخ-ببيشة',
  'تسليك-مجاري-ببيشة',
  'تنظيف-ستائر-ومراتب-ببيشة',
  'جلي-رخام-ببيشة',
  'تنظيف-واجهات-ببيشة',
  'تنظيف-بعد-البناء-ببيشة',
  'تنظيف-المنشآت-ببيشة',
];

describe('owner-approved pricing copy', () => {
  it.each(Object.entries(STARTING_PRICES))('%s shows its approved starting price and final-price note', (slug, phrase) => {
    const text = mainText(slug);
    expect(text).toContain(phrase);
    expect(text).toContain('السعر النهائي');
  });

  it.each(OTHER_SERVICES)('%s states the price varies by case and carries no riyal amount in its own content', (slug) => {
    const $ = load(slug);
    const proseText = $('main .prose').text();
    expect(proseText).toContain('السعر يختلف حسب الحالة — تواصل واتساب');
    expect(proseText).not.toMatch(/ر\.س|\d+\s*ريال/);
  });

  it('home shows the starting-prices section with the six services and the other-services note', () => {
    const $ = load('');
    const section = $('#prices');
    expect(section.length).toBe(1);
    expect(section.find('.price-list li').length).toBe(6);
    for (const amount of ['250 ر.س', '150 ر.س', '50 ر.س']) {
      expect(section.text()).toContain(amount);
    }
    expect(section.text()).toContain('السعر يختلف حسب الحالة — تواصل واتساب');
  });

  it('every page footer links to the privacy policy', () => {
    for (const slug of [...REQUIRED_SERVICES, 'من-نحن', 'تواصل', 'سياسة-الخصوصية']) {
      const $ = load(slug);
      expect($('footer a[href="/سياسة-الخصوصية/"]').length, slug).toBeGreaterThanOrEqual(1);
    }
    expect(load('')('footer a[href="/سياسة-الخصوصية/"]').length).toBeGreaterThanOrEqual(1);
  });

  it('each WhatsApp CTA uses the per-page prefill message and preserves data-cta tracking', () => {
    const $ = load('تنظيف-مكيفات-ببيشة');
    const ctas = $('main a[data-cta="whatsapp"][data-cta-source="تنظيف-مكيفات-ببيشة"]');
    expect(ctas.length).toBeGreaterThanOrEqual(1);
    const text = new URL(ctas.first().attr('href')!).searchParams.get('text') ?? '';
    expect(text).toContain('أبغى تنظيف مكيفات في بيشة');
    expect(ctas.first().text().trim()).toBe('احجز تنظيف المكيف');
  });
});

describe('contact page actions', () => {
  it('shows at least two WhatsApp buttons and a call button inside main', () => {
    const $ = load('تواصل');
    expect($('main a[data-cta="whatsapp"]').length).toBeGreaterThanOrEqual(2);
    expect($('main a[data-cta="call"]').length).toBeGreaterThanOrEqual(1);
  });
});
