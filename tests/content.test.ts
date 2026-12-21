import { describe, it, expect } from 'vitest';
import { load, mainText, words } from './helpers/dist';

const BANNED =
  /(ضمان|مضمون|نضمن|أفضل شركة|افضل شركة|تقييم|نجوم|⭐|ريال|سنوات الخبرة|\[؟\]|عايز|عاوز|إزاي|ازاي|كده|كدا|أوي|بتاع|بتاعة|دلوقتي)/;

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
