import { describe, it, expect } from 'vitest';
import {
  localBusinessSchema,
  serviceSchema,
  faqSchema,
  breadcrumbSchema,
  websiteSchema,
} from '../src/lib/schema';
import { SITE, canonicalUrl, whatsappUrlWithText } from '../src/lib/site';
import { load } from './helpers/dist';

describe('schema builders', () => {
  it('LocalBusiness uses confirmed NAP and owner-confirmed facts only', () => {
    const s = localBusinessSchema();
    expect(s['@type']).toBe('LocalBusiness');
    expect(s['@id']).toBe('https://anwarbesha.com/#business');
    expect(s.name).toBe('أنوار بيشة');
    expect(s.telephone).toBe('+966532406861');
    expect(s.url).toBe('https://anwarbesha.com/');
    expect(s.areaServed).toEqual({
      '@type': 'AdministrativeArea',
      name: 'بيشة وجميع مراكزها وما حولها',
    });
    expect(s.description).toBe('شركة تنظيف في بيشة وجميع مراكزها وما حولها، خبرة أكثر من 8 سنوات.');
    expect(s.image).toBe('https://anwarbesha.com/images/og-default.jpg');
    expect(s.logo).toEqual({
      '@type': 'ImageObject',
      url: 'https://anwarbesha.com/images/logo.png',
    });
    expect(s.priceRange).toBe('SAR 50+');
    for (const key of [
      'aggregateRating',
      'review',
      'openingHours',
      'openingHoursSpecification',
      'address',
      'price',
      'lowPrice',
      'highPrice',
      'priceSpecification',
      'offers',
    ])
      expect(s[key]).toBeUndefined();
  });
  it('Service links to business @id and the confirmed service area', () => {
    const s = serviceSchema({
      name: 'تنظيف مكيفات ببيشة',
      description: 'وصف',
      url: 'https://anwarbesha.com/تنظيف-مكيفات-ببيشة/',
    });
    expect(s['@type']).toBe('Service');
    expect(s.provider).toEqual({ '@id': 'https://anwarbesha.com/#business' });
    expect(s.areaServed).toEqual({
      '@type': 'AdministrativeArea',
      name: 'بيشة وجميع مراكزها وما حولها',
    });
  });
  it('FAQPage mirrors every q/a', () => {
    const s = faqSchema([
      { q: 'س1', a: 'ج1' },
      { q: 'س2', a: 'ج2' },
    ]);
    expect(s['@type']).toBe('FAQPage');
    expect((s.mainEntity as any[]).map((x) => x.name)).toEqual(['س1', 'س2']);
  });
  it('Breadcrumb positions start at 1 in order', () => {
    const s = breadcrumbSchema([
      { name: 'الرئيسية', url: 'https://anwarbesha.com/' },
      { name: 'الخدمات', url: 'https://anwarbesha.com/x/' },
    ]);
    expect((s.itemListElement as any[]).map((x) => x.position)).toEqual([1, 2]);
  });
  it('WebSite schema is Arabic', () => {
    expect(websiteSchema()).toMatchObject({
      '@type': 'WebSite',
      inLanguage: 'ar',
      name: 'أنوار بيشة',
    });
  });
});

describe('site constants and url helpers', () => {
  it('SITE holds the confirmed NAP and service area', () => {
    expect(SITE).toEqual({
      url: 'https://anwarbesha.com',
      name: 'أنوار بيشة',
      phoneDisplay: '0532406861',
      phoneE164: '+966532406861',
      telHref: 'tel:+966532406861',
      whatsappUrl: 'https://wa.me/966532406861',
      areaServed: 'بيشة',
      serviceAreaText: 'بيشة وجميع مراكزها وما حولها',
    });
  });
  it('canonicalUrl resolves on https://anwarbesha.com with trailing slash', () => {
    expect(canonicalUrl('/')).toBe('https://anwarbesha.com/');
    expect(canonicalUrl('/about/')).toBe('https://anwarbesha.com/about/');
    expect(canonicalUrl('/about')).toBe('https://anwarbesha.com/about/');
    expect(canonicalUrl('')).toBe('https://anwarbesha.com/');
  });
  it('canonicalUrl keeps Arabic slugs encoded and slash-terminated', () => {
    expect(canonicalUrl('/تنظيف-مكيفات-ببيشة/')).toBe(
      new URL('/تنظيف-مكيفات-ببيشة/', SITE.url).href,
    );
    expect(canonicalUrl('/تنظيف-مكيفات-ببيشة')).toBe(
      new URL('/تنظيف-مكيفات-ببيشة/', SITE.url).href,
    );
  });
  it('whatsappUrlWithText points to wa.me and encodes the message', () => {
    const url = whatsappUrlWithText('أبغى عرض لتنظيف مكيفات');
    expect(url.startsWith('https://wa.me/966532406861?text=')).toBe(true);
    const text = new URL(url).searchParams.get('text');
    expect(text).toBe('أبغى عرض لتنظيف مكيفات');
  });
});

describe('AC service page JSON-LD', () => {
  const slug = 'تنظيف-مكيفات-ببيشة';
  const $ = load(slug);
  const blocks = $('script[type="application/ld+json"]')
    .map((_, el) => JSON.parse($(el).text()))
    .get() as any[];
  const pageUrl = `https://anwarbesha.com/${slug}/`;
  const businessId = 'https://anwarbesha.com/#business';

  it('emits Service linked to the business @id with the canonical url', () => {
    const service = blocks.find((b) => b['@type'] === 'Service');
    expect(service).toBeTruthy();
    expect(service.provider).toEqual({ '@id': businessId });
    expect(service.url).toBe(pageUrl);
    expect(service.name).toBe('تنظيف مكيفات ببيشة');
  });

  it('emits FAQPage whose questions and answers mirror the visible details', () => {
    const faq = blocks.find((b) => b['@type'] === 'FAQPage');
    expect(faq).toBeTruthy();
    const questions = faq.mainEntity as any[];
    const details = $('main details');
    expect(questions.length).toBe(details.length);
    expect(details.length).toBeGreaterThanOrEqual(6);
    details.each((i, el) => {
      const name = questions[i].name as string;
      const answer = questions[i].acceptedAnswer.text as string;
      expect($(el).find('summary').text().trim()).toBe(name);
      expect($(el).text().replace(/\s+/g, ' ')).toContain(answer);
    });
  });

  it('emits a BreadcrumbList in correct order ending at the service page', () => {
    const crumbs = blocks.find((b) => b['@type'] === 'BreadcrumbList');
    expect(crumbs).toBeTruthy();
    const items = crumbs.itemListElement as any[];
    expect(items.length).toBeGreaterThanOrEqual(2);
    expect(items.map((x) => x.position)).toEqual(items.map((_, i) => i + 1));
    expect(items[0]).toMatchObject({ name: 'الرئيسية', item: canonicalUrl('/') });
    expect(items[items.length - 1]).toMatchObject({
      name: 'تنظيف مكيفات ببيشة',
      item: pageUrl,
    });
  });

  it('allows only the approved SAR 50+ priceRange on LocalBusiness and omits other schema keys', () => {
    expect(blocks.length).toBeGreaterThanOrEqual(4);
    const localBusiness = blocks.filter((b) => b['@type'] === 'LocalBusiness');
    expect(localBusiness).toHaveLength(1);
    expect(localBusiness[0].priceRange).toBe('SAR 50+');
    for (const block of blocks) {
      if (block['@type'] !== 'LocalBusiness') expect(block.priceRange).toBeUndefined();
      expect(JSON.stringify(block)).not.toMatch(/aggregateRating|review|openingHours|streetAddress/);
    }
  });
});
