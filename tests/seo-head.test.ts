import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';

const $ = cheerio.load(readFileSync('dist/index.html', 'utf8'));
describe('BaseLayout head', () => {
  it('has title, description, canonical and OG tags', () => {
    expect($('title').text().length).toBeGreaterThanOrEqual(35);
    expect($('meta[name="description"]').attr('content')!.length).toBeGreaterThanOrEqual(120);
    expect($('link[rel="canonical"]').attr('href')).toBe('https://anwarbesha.com/');
    expect($('meta[property="og:url"]').attr('content')).toBe('https://anwarbesha.com/');
    expect($('meta[property="og:locale"]').attr('content')).toBe('ar_SA');
    expect($('meta[name="robots"]').attr('content')).toContain('index');
  });
  it('title and description stay inside the global SEO limits', () => {
    expect($('title').text().length).toBeLessThanOrEqual(65);
    const description = $('meta[name="description"]').attr('content')!;
    expect(description.length).toBeLessThanOrEqual(160);
    expect(description).toContain('تنظيف');
  });
  it('has Open Graph, Twitter, favicon and viewport basics', () => {
    expect($('meta[charset]').attr('charset')).toBe('utf-8');
    expect($('meta[name="viewport"]').attr('content')).toContain('width=device-width');
    expect($('meta[property="og:type"]').attr('content')).toBe('website');
    expect($('meta[property="og:site_name"]').attr('content')).toBe('أنوار بيشة');
    expect($('meta[property="og:title"]').attr('content')).toBe($('title').text());
    expect($('meta[property="og:description"]').attr('content')).toBe(
      $('meta[name="description"]').attr('content'),
    );
    expect($('meta[property="og:image"]').attr('content')).toBe(
      'https://anwarbesha.com/images/og-default.jpg',
    );
    expect($('meta[name="twitter:card"]').attr('content')).toBe('summary_large_image');
    expect($('link[rel="icon"]').attr('href')).toBe('/favicon.svg');
  });
  it('emits parseable JSON-LD with LocalBusiness required keys', () => {
    const blocks = $('script[type="application/ld+json"]')
      .map((_, el) => JSON.parse($(el).text()))
      .get();
    const business = blocks.find((b: any) => b['@type'] === 'LocalBusiness') as any;
    expect(business).toBeTruthy();
    expect(business['@id']).toBe('https://anwarbesha.com/#business');
  });
  it('emits exactly one LocalBusiness with the approved priceRange and no banned schema keys', () => {
    const blocks = $('script[type="application/ld+json"]')
      .map((_, el) => JSON.parse($(el).text()))
      .get() as any[];
    const businesses = blocks.filter((b) => b['@type'] === 'LocalBusiness');
    expect(businesses).toHaveLength(1);
    expect(businesses[0].priceRange).toBe('SAR 50+');
    for (const block of blocks) {
      expect(block['@context']).toBe('https://schema.org');
      for (const key of [
        'aggregateRating',
        'review',
        'openingHours',
        'openingHoursSpecification',
        'address',
        'streetAddress',
        'price',
        'lowPrice',
        'highPrice',
        'priceSpecification',
        'offers',
      ])
        expect(block[key]).toBeUndefined();
      if (block['@type'] !== 'LocalBusiness') expect(block.priceRange).toBeUndefined();
      else expect(block.priceRange).toBe('SAR 50+');
    }
  });
  it('renders the skip link and a single main landmark target', () => {
    expect($('a.skip-link').attr('href')).toBe('#main-content');
    expect($('a.skip-link').text().trim().length).toBeGreaterThan(0);
    expect($('main#main-content').length).toBe(1);
  });
});
