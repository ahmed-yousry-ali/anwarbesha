import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as cheerio from 'cheerio';
import type { WorkItem } from '../src/data/work';
import { formatWorkDate, hasVisibleWorkItems, workSectionCopy } from '../src/lib/work';

const lum = (hex: string) => {
  const [r, g, b] = hex.match(/\w\w/g)!.map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const html = readFileSync('dist/index.html', 'utf8');
const $ = cheerio.load(html);
const cssDir = 'dist/_astro';
const cssFiles = existsSync(cssDir) ? readdirSync(cssDir) : [];
const builtCss = cssFiles.filter((f) => f.endsWith('.css')).map((f) => readFileSync(`${cssDir}/${f}`, 'utf8')).join('\n');
const sourceCss = existsSync('src/styles/global.css') ? readFileSync('src/styles/global.css', 'utf8') : '';
const decodeHref = (href: string | undefined) => decodeURIComponent(href ?? '');
const walkHtml = (dir: string): string[] => {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) files.push(full);
  }
  return files;
};

describe('design system', () => {
  it('meets WCAG AA contrast for text pairs', () => {
    expect(ratio('#0F1B3D', '#1EC3E8')).toBeGreaterThanOrEqual(4.5); // ink on cyan CTA
    expect(ratio('#FFFFFF', '#2457E6')).toBeGreaterThanOrEqual(4.5); // white on blue
    expect(ratio('#5D6787', '#FFFFFF')).toBeGreaterThanOrEqual(4.5); // muted on white
    expect(ratio('#FFFFFF', '#1A3FB0')).toBeGreaterThanOrEqual(4.5); // white on blue-deep
  });

  it('page has chrome, skip link, CTA links and no external fonts', () => {
    const html = readFileSync('dist/index.html', 'utf8');
    const $ = cheerio.load(html);
    expect($('a.skip-link').length).toBe(1);
    expect($('header nav a').length).toBeGreaterThanOrEqual(4);
    expect($('footer').length).toBe(1);
    expect($('a[data-cta="whatsapp"]').first().attr('href')).toMatch(/^https:\/\/wa\.me\/966532406861/);
    expect($('a[data-cta="call"]').first().attr('href')).toBe('tel:+966532406861');
    expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
    const css = readdirSync('dist/_astro').filter((f) => f.endsWith('.css')).map((f) => readFileSync(`dist/_astro/${f}`, 'utf8')).join('\n');
    expect(css).toMatch(/Readex Pro/);
  });

  it('global.css starts with the literal blue tokens and keeps accessibility rules', () => {
    expect(
      sourceCss.startsWith(
        ':root{--blue:#2457E6;--blue-deep:#1A3FB0;--cyan:#1EC3E8;--sky:#EAF3FF;--ink:#0F1B3D;--muted:#5D6787;--card:#FFFFFF;--line:#E3E9F5;--r:20px}',
      ),
    ).toBe(true);
    expect(sourceCss).toContain(':focus-visible{outline:3px solid var(--blue);outline-offset:3px}');
    expect(sourceCss).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(sourceCss).toContain('animation:none!important;transition:none!important');
    expect(sourceCss).toContain('.skip-link');
    expect(sourceCss).toMatch(/\.btn-wa\{[^}]*background:var\(--cyan\);[^}]*color:var\(--ink\)/);
    expect(sourceCss).toMatch(/\.pill-blue\{[^}]*background:var\(--blue\);[^}]*color:#fff/);
    expect(sourceCss).toContain('.wrap{max-width:1180px;margin:0 auto;padding:0 20px}');
  });

  it('self-hosts Readex Pro locally with no Google Fonts', () => {
    expect(builtCss).toMatch(/Readex Pro/);
    expect(builtCss).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
    expect(existsSync('dist/fonts/readex-pro-arabic.woff2')).toBe(true);
    expect(existsSync('dist/fonts/readex-pro-latin.woff2')).toBe(true);
    expect(html).toContain('href="/fonts/readex-pro-arabic.woff2" as="font"');
    expect(html).toContain('href="/fonts/readex-pro-latin.woff2" as="font"');
    expect(builtCss).toMatch(/font-display:\s*optional/);
  });

  it('header carries the brand, section links and the phone pill, with a live /#work link when work media exists', () => {
    const logo = $('header a.logo');
    expect(logo.text().trim()).toBe('أنوار بيشة');
    expect(logo.attr('href')).toBe('/');
    const hrefs = $('header nav a').map((_, a) => decodeHref($(a).attr('href'))).get();
    for (const expected of ['/#services', '/#work', '/#faq', '/تواصل/', 'tel:+966532406861']) {
      expect(hrefs).toContain(expected);
    }
    expect($('header nav').text()).toContain('من شغلنا');
    const home = cheerio.load(readFileSync('dist/index.html', 'utf8'));
    expect(home('#work').length).toBe(1);
    expect(home('#work video, #work img').length).toBeGreaterThan(0);
    for (const file of walkHtml('dist')) {
      const page = readFileSync(file, 'utf8');
      if (page.includes('href="/#work"')) {
        expect(home('#work').length, `${file} work link target`).toBe(1);
      }
    }
    const phone = $('header a[data-cta="call"]');
    expect(phone.length).toBe(1);
    expect(phone.attr('href')).toBe('tel:+966532406861');
    expect(phone.text().trim()).toBe('0532406861');
    expect(phone.hasClass('pill')).toBe(true);
    expect(phone.hasClass('pill-blue')).toBe(true);
  });

  it('footer links every service plus about and contact, with the required line', () => {
    const footer = $('footer');
    expect(footer.length).toBe(1);
    const hrefs = footer.find('a').map((_, a) => decodeHref($(a).attr('href'))).get();
    const expected = [
      '/تنظيف-مكيفات-ببيشة/',
      '/تنظيف-كنب-ببيشة/',
      '/مكافحة-حشرات-ببيشة/',
      '/تنظيف-مجالس-ببيشة/',
      '/تنظيف-منازل-ببيشة/',
      '/تنظيف-سجاد-ببيشة/',
      '/تنظيف-خزانات-ببيشة/',
      '/تسليك-مجاري-ببيشة/',
      '/جلي-رخام-ببيشة/',
      '/تنظيف-مطابخ-ببيشة/',
      '/تنظيف-بعد-البناء-ببيشة/',
      '/تنظيف-ستائر-ومراتب-ببيشة/',
      '/تنظيف-واجهات-ببيشة/',
      '/تنظيف-المنشآت-ببيشة/',
      '/من-نحن/',
      '/تواصل/',
      '/سياسة-الخصوصية/',
    ];
    for (const href of expected) expect(hrefs).toContain(href);
    const text = footer.text().replace(/\s+/g, ' ').trim();
    expect(text).toContain('أنوار بيشة · شركة تنظيف ببيشة · 0532406861');
    expect(text).not.toMatch(/ضمان|مضمون|نضمن|ريال|\[؟\]/);
  });

  it('WhatsApp CTAs are safe external links with a tracked source', () => {
    const links = $('a[data-cta="whatsapp"]');
    expect(links.length).toBeGreaterThanOrEqual(2);
    links.each((_, el) => {
      const a = $(el);
      expect(a.attr('href')).toMatch(/^https:\/\/wa\.me\/966532406861/);
      expect(a.attr('target')).toBe('_blank');
      expect(a.attr('rel')).toBe('noopener noreferrer');
      expect(a.attr('data-cta-source')).toBeTruthy();
      expect(a.text().trim().length).toBeGreaterThan(0);
    });
    expect($('a[data-cta-source="action-bar"][data-cta="whatsapp"]').length).toBe(1);
    expect($('a[data-cta-source="home"][data-cta="whatsapp"]').length).toBe(1);
  });

  it('CTA band renders the neutral default heading and reassurance copy', () => {
    const cta = $('.cta');
    expect(cta.length).toBe(1);
    expect(cta.find('h2').text().trim()).toBe('اطلب خدمتك الحين');
    expect(cta.find('p').first().text().trim()).toBe('أرسل صورة للمكان، ونرد عليك بالسعر.');
    expect(cta.find('a[data-cta="whatsapp"]').attr('href')).toMatch(
      /^https:\/\/wa\.me\/966532406861\?text=/,
    );
    expect(html).not.toContain('جاهزين نجيك اليوم');
  });

  it('keeps the work section copy and visibility tied to actual media types', () => {
    const image: WorkItem = {
      type: 'image',
      key: 'a.webp',
      alt: 'صورة',
      caption: 'c',
      neighbourhood: 'n',
      date: 'd',
    };
    const video: WorkItem = {
      type: 'video',
      key: 'videos/a.mp4',
      alt: 'فيديو',
      caption: 'c',
      neighbourhood: 'n',
      date: 'd',
      poster: { key: 'p.webp', alt: 'بوستر' },
      captions: 'captions/a.vtt',
    };
    const available = (key: string) => key === 'a.webp' || key === 'p.webp';

    expect(workSectionCopy([image])).toBe('صور من شغل حقيقي، مع الحي والتاريخ.');
    expect(workSectionCopy([video])).toBe('فيديوهات من شغل حقيقي، مع الحي والتاريخ.');
    expect(workSectionCopy([image, video])).toBe('صور وفيديوهات من شغل حقيقي، مع الحي والتاريخ.');

    expect(hasVisibleWorkItems([], false, available)).toBe(false);
    expect(hasVisibleWorkItems([], true, available)).toBe(false);
    expect(hasVisibleWorkItems([image], false, available)).toBe(true);
    expect(hasVisibleWorkItems([{ ...image, key: 'missing.webp' }], false, available)).toBe(false);
    expect(hasVisibleWorkItems([{ ...video, poster: { key: 'missing.webp', alt: 'x' } }], false, available)).toBe(false);
    expect(hasVisibleWorkItems([image], true, () => false)).toBe(true);
  });

  it('home puts proof after services, trims repeated copy and uses short tappable cards', () => {
    const servicesIdx = html.indexOf('id="services"');
    const workIdx = html.indexOf('id="work"');
    const whyIdx = html.indexOf('class="why"');
    expect(servicesIdx).toBeGreaterThan(-1);
    expect(workIdx).toBeGreaterThan(servicesIdx);
    expect(whyIdx).toBeGreaterThan(workIdx);

    const cards = $('#services .grid .svc');
    expect(cards.length).toBe(4);
    expect($('#services .svc-icon svg').length).toBe(4);
    cards.each((_, el) => {
      expect($(el).find('p').text().trim().length).toBeLessThanOrEqual(40);
    });
    const chips = $('.more-services a.svc-chip');
    expect(chips.length).toBe(10);
    chips.each((_, el) => {
      expect($(el).get(0)!.tagName).toBe('a');
      expect(decodeHref($(el).attr('href'))).toMatch(/^\/.+\/$/);
    });
    expect($('.more-services button').length).toBe(0);
    expect($('.more-services').text()).not.toContain('وغير كذا عندنا');
    expect(sourceCss).toContain('.svc h3 a::after');
    expect(sourceCss).toMatch(/\.svc h3\{[^}]*min-height:2\.8em/);
    expect(html).toContain('M4 18h16');

    expect($('.work-gallery > .work-item').length).toBe(4);
    expect($('#work .work-item').length).toBe(8);
    expect($('details.work-more summary').text()).toContain('شوف المزيد');
    expect($('#work video[controls]').length).toBe(0);
    expect($('#work .work-play').length).toBe(8);
    expect($('script[data-work-player]').length).toBe(1);

    expect($('.about-section').length).toBe(0);
    expect($('#faq').text()).toContain('يطلع وسخ على الأثاث؟');
    expect(html).not.toContain('بيطلع وسخ');

    expect(sourceCss).toMatch(/\.blobwrap\{[^}]*max-width:340px/);
    expect(sourceCss).not.toMatch(/\.blobwrap\{[^}]*order:-1/);

    expect($('h1').text().replace(/\s+/g, ' ').trim()).toBe('شركة تنظيف ببيشة تثق فيها');
    expect($('.hero .badge').length).toBe(0);
    expect($('.hero .actions a[href="#services"]').attr('class')).toContain('pill-outline');
    expect($('.hero .actions a[data-cta="whatsapp"]').attr('class')).toContain('btn-wa');
    expect(sourceCss).toContain('.pill-outline{');
    expect(sourceCss).toContain('.hero-section{padding:0}');
    expect($('.home-answer .answer').text().trim().length).toBeLessThanOrEqual(120);

    const steps = $('#book .step');
    expect(steps.length).toBe(3);
    expect(steps.eq(0).find('h3').text().trim()).toBe('أرسل على واتساب');
    steps.each((_, el) => {
      expect($(el).find('h3').text().trim()).not.toBe($(el).find('p').text().trim());
    });
  });

  it('formats work dates with Arabic month names so RTL does not reverse ISO dates', () => {
    expect(formatWorkDate('2025-01-04')).toBe('4 يناير 2025');
    expect(formatWorkDate('2024-11-15')).toBe('15 نوفمبر 2024');
    expect(formatWorkDate('2024-12-31')).toBe('31 ديسمبر 2024');
    expect(formatWorkDate('d')).toBe('d');
    expect(formatWorkDate('2025-02-30')).toBe('2025-02-30');
  });

  it('mobile action bar uses the 2fr/1fr split with 56px targets and footer clearance', () => {
    const bar = $('.action-bar');
    expect(bar.length).toBe(1);
    expect(bar.find('a[data-cta="whatsapp"]').length).toBe(1);
    expect(bar.find('a[data-cta="call"]').length).toBe(1);
    expect(bar.find('a[data-cta="call"]').attr('href')).toBe('tel:+966532406861');
    expect(sourceCss).toMatch(/\.action-bar\{display:none\}/);
    expect(sourceCss).toMatch(/@media\s*\(max-width:\s*560px\)/);
    expect(sourceCss).toMatch(/grid-template-columns:\s*2fr\s+1fr/);
    expect(sourceCss).toMatch(/min-height:\s*56px/);
    expect(sourceCss).toMatch(/\.site-footer\{[^}]*padding:\s*40px 0 110px/);
  });

  it('uses at most three sparkles in the viewport and no visible placeholders', () => {
    expect((html.match(/✦/g) ?? []).length).toBeLessThanOrEqual(3);
    expect(html).not.toMatch(/\[؟\]/);
  });

  it('FAQ summary is a 44px+ touch target', () => {
    const faqSource = readFileSync('src/components/FaqList.astro', 'utf8');
    expect(faqSource).toMatch(/\.faq-section\s+summary\s*\{[^}]*min-height:\s*44px/);
    const acHtml = readFileSync('dist/تنظيف-مكيفات-ببيشة/index.html', 'utf8');
    // Astro may inline page-only component CSS in the HTML or emit it in the
    // shared stylesheet linked from the page; the rule must exist in either.
    expect(acHtml + '\n' + builtCss).toMatch(
      /\.faq-section\[[^\]]+\]\s+summary\[[^\]]+\]\{[^}]*min-height:\s*44px/,
    );
  });
});
