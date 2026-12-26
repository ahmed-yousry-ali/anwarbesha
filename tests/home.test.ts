import { describe, it, expect } from 'vitest';
import { load, mainText, words } from './helpers/dist';

describe('home + static pages', () => {
  it('home has h1, keyword in first 100 words, featured services and valid schemas', () => {
    const $ = load('');
    expect($('h1').length).toBe(1);
    expect(mainText('').slice(0, 800)).toContain('شركة تنظيف ببيشة');
    expect(words(mainText(''))).toBeGreaterThanOrEqual(500);
    const featured = [
      '/تنظيف-مكيفات-ببيشة/',
      '/تنظيف-كنب-ببيشة/',
      '/تنظيف-مجالس-ببيشة/',
      '/مكافحة-حشرات-ببيشة/',
    ];
    for (const href of featured) expect($(`main a[href="${href}"]`).length).toBeGreaterThan(0);
    const blocks = $('script[type="application/ld+json"]').map((_, el) => JSON.parse($(el).text())).get();
    expect(blocks.some((b: any) => b['@type'] === 'LocalBusiness')).toBe(true);
    expect(blocks.some((b: any) => b['@type'] === 'FAQPage')).toBe(true);
    expect($('main details').length).toBeGreaterThanOrEqual(4);
    expect($('title').text()).toBe('شركة تنظيف ببيشة | أنوار بيشة لخدمات التنظيف');
  });
  it('has the starting-prices section with six services and service-card price badges', () => {
    const $ = load('');
    const section = $('#prices');
    expect(section.length).toBe(1);
    expect(section.find('.price-list li').length).toBe(6);
    expect(section.text()).toContain('السعر يختلف حسب الحالة — تواصل واتساب');
    const badges = $('#services .svc .svc-price');
    expect(badges.length).toBe(3);
    badges.each((_, el) => expect($(el).text().trim()).toMatch(/^تبدأ من \d+ ر\.س$/));
  });
  it('about and contact pages exist with required lengths and no banned claims', () => {
    expect(words(mainText('من-نحن'))).toBeGreaterThanOrEqual(400);
    expect(words(mainText('تواصل'))).toBeGreaterThanOrEqual(200);
    expect(mainText('من-نحن')).not.toMatch(/ضمان|سجل تجاري|اسم قانوني|تقييم/);
    expect(mainText('من-نحن')).toContain('أكثر من 8 سنوات خبرة');
    expect(mainText('من-نحن')).toContain('المواعيد بالاتفاق مع صاحب العمل، والهاتف والواتساب متاح طول اليوم');
    expect(load('تواصل')('a[data-cta="whatsapp"]').length).toBeGreaterThanOrEqual(2);
  });
});
