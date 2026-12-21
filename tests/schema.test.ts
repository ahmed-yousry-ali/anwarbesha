import { describe, it, expect } from 'vitest';
import {
  localBusinessSchema,
  serviceSchema,
  faqSchema,
  breadcrumbSchema,
  websiteSchema,
} from '../src/lib/schema';
import { SITE, canonicalUrl, whatsappUrlWithText } from '../src/lib/site';

describe('schema builders', () => {
  it('LocalBusiness uses confirmed NAP only', () => {
    const s = localBusinessSchema();
    expect(s['@type']).toBe('LocalBusiness');
    expect(s['@id']).toBe('https://anwarbesha.com/#business');
    expect(s.name).toBe('أنوار بيشة');
    expect(s.telephone).toBe('+966532406861');
    expect(s.url).toBe('https://anwarbesha.com/');
    expect(s.areaServed).toEqual({ '@type': 'City', name: 'بيشة' });
    for (const key of ['aggregateRating', 'review', 'priceRange', 'openingHours', 'address'])
      expect(s[key]).toBeUndefined();
  });
  it('Service links to business @id and Bisha', () => {
    const s = serviceSchema({
      name: 'تنظيف مكيفات ببيشة',
      description: 'وصف',
      url: 'https://anwarbesha.com/تنظيف-مكيفات-ببيشة/',
    });
    expect(s['@type']).toBe('Service');
    expect(s.provider).toEqual({ '@id': 'https://anwarbesha.com/#business' });
    expect(s.areaServed).toEqual({ '@type': 'City', name: 'بيشة' });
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
      serviceAreaText: 'بيشة والمراكز التابعة لها',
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
