import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const md = readFileSync('docs/old-urls.md', 'utf8');
const oldSlugs = [...md.matchAll(/^\|\s*\d+\s*\|[^|]+\|[^|]+\|\s*([^|]+?)\s*\|/gm)].map((m) => m[1].replace(/\s*\(.*$/, '').trim());
const redirects = existsSync('dist/_redirects') ? readFileSync('dist/_redirects', 'utf8') : '';
const newSlugs = ['تنظيف-مكيفات-ببيشة','تنظيف-كنب-ببيشة','مكافحة-حشرات-ببيشة','تنظيف-مجالس-ببيشة','تنظيف-منازل-ببيشة','تنظيف-سجاد-ببيشة','تنظيف-خزانات-ببيشة','تسليك-مجاري-ببيشة','جلي-رخام-ببيشة','تنظيف-مطابخ-ببيشة','تنظيف-بعد-البناء-ببيشة','تنظيف-ستائر-ومراتب-ببيشة','تنظيف-واجهات-ببيشة','تنظيف-المنشآت-ببيشة','من-نحن','تواصل'];

const lines = redirects.split(/\r?\n/);
const ruleFor = (from: string) => lines.find((line) => line.startsWith(`${from} `));
const targetOf = (from: string) => ruleFor(from)?.split(/\s+/)[1];

describe('old URL redirects', () => {
  it('inventory has 96 old URLs', () => expect(oldSlugs.length).toBe(96));

  it('public/_redirects is generated and copied into dist', () => {
    expect(existsSync('public/_redirects')).toBe(true);
    expect(existsSync('dist/_redirects')).toBe(true);
  });

  it('every old URL either is a new page or 301s to an existing target', () => {
    for (const slug of oldSlugs) {
      if (newSlugs.includes(slug)) {
        expect(existsSync(`dist/${slug}/index.html`), `live page ${slug} is not built`).toBe(true);
        expect(redirects).not.toMatch(new RegExp(`^/${slug}/\\s`, 'm'));
        continue;
      }
      const rule = lines.find((l) => l.startsWith(`/${slug}/ `));
      expect(rule, `missing rule for ${slug}`).toBeTruthy();
      const [, target, code] = rule!.split(/\s+/);
      expect(code).toBe('301');
      expect(target === '/' || newSlugs.includes(target.replace(/^\/|\/$/g, ''))).toBe(true);
    }
  });

  it('old URLs that are also live pages (AC and sofa) are never redirected, so no self-redirect loop', () => {
    const overlaps = [...new Set(oldSlugs)].filter((slug) => newSlugs.includes(slug));
    expect(overlaps.sort()).toEqual(['تنظيف-كنب-ببيشة', 'تنظيف-مكيفات-ببيشة'].sort());
    for (const slug of overlaps) {
      expect(existsSync(`dist/${slug}/index.html`)).toBe(true);
      expect(ruleFor(`/${slug}/`)).toBeUndefined();
      expect(redirects).not.toMatch(new RegExp(`^/${slug}/\\s`, 'm'));
      expect(redirects).not.toMatch(new RegExp(`^/${slug}/ /${slug}/\\s`, 'm'));
    }
  });

  it('wildcards exist and wp paths are not redirected', () => {
    expect(existsSync('dist/_redirects')).toBe(true);
    for (const p of ['/category/*', '/tag/*', '/author/*', '/page/*', '/feed/']) expect(redirects).toContain(p);
    expect(redirects).toContain('/sitemap_index.xml /sitemap.xml 301');
    expect(redirects).not.toMatch(/wp-admin|wp-login\.php|xmlrpc\.php/);
  });

  it('keeps the raw UTF-8 rule for Arabic paths and adds an encodeURI duplicate', () => {
    expect(ruleFor('/تنظيف-كنب-في-بيشة/')).toBe('/تنظيف-كنب-في-بيشة/ /تنظيف-كنب-ببيشة/ 301');
    const encoded = encodeURI('/تنظيف-كنب-في-بيشة/');
    expect(encoded).not.toBe('/تنظيف-كنب-في-بيشة/');
    expect(ruleFor(encoded)).toBe(`${encoded} /تنظيف-كنب-ببيشة/ 301`);
  });

  it('adds a /slug/feed/ rule for every old URL', () => {
    for (const slug of oldSlugs) {
      const rule = ruleFor(`/${slug}/feed/`);
      expect(rule, `missing feed rule for ${slug}`).toBeTruthy();
      expect(rule!.split(/\s+/).slice(1)).toEqual(['/', '301']);
    }
    expect(ruleFor('/comments/feed/')).toBe('/comments/feed/ / 301');
  });

  it('applies the ordered rules to tricky slugs (ASCII map, الخشب, بالرياض, بعد التسليم)', () => {
    const expected: Record<string, string> = {
      'rsh-mbiddt-bisha-2026': '/مكافحة-حشرات-ببيشة/',
      'tnzif-mtabkh-tjaryya-2026': '/تنظيف-مطابخ-ببيشة/',
      'tnzif-mjalss-bisha-2026': '/تنظيف-مجالس-ببيشة/',
      'tnzif-khznat-qlwya-2026': '/تنظيف-خزانات-ببيشة/',
      'tlmy3-rkhm-bisha-2026': '/جلي-رخام-ببيشة/',
      'mkafha-srasir-bisha-2026': '/مكافحة-حشرات-ببيشة/',
      'tnzif-wajhat-mbani-2026': '/تنظيف-واجهات-ببيشة/',
      'tnzif-sjad-bisha-2026': '/تنظيف-سجاد-ببيشة/',
      'mkafha-nml-bisha-2026': '/مكافحة-حشرات-ببيشة/',
      'تنظيف-الخشب-في-بيشة': '/جلي-رخام-ببيشة/',
      'تنظيف-المطابخ-وإزالة-الدهون-في-بيشة': '/تنظيف-مطابخ-ببيشة/',
      'تنظيف-الخشب-في-بيشة-2': '/جلي-رخام-ببيشة/',
      'شركة-لتنظيف-المنازل-بالرياض': '/',
      'تنظيف-الشقق-بعد-التسليم-في-بيشة': '/تنظيف-بعد-البناء-ببيشة/',
      'تنظيف-قبل-الانتقال-في-بيشة': '/تنظيف-منازل-ببيشة/',
      'تنظيف-المطاعم-في-بيشة': '/تنظيف-المنشآت-ببيشة/',
      'تنظيف-ما-بعد-البناء-في-بيشة': '/تنظيف-بعد-البناء-ببيشة/',
      'تنظيف-الثريات-والنجف-في-بيشة': '/تنظيف-ستائر-ومراتب-ببيشة/',
      'تنظيف-الفنادق-في-بيشة': '/تنظيف-المنشآت-ببيشة/',
      'تنظيف-الكنب-في-بيشة': '/تنظيف-كنب-ببيشة/',
      'تنظيف-في-بيشة': '/',
    };
    for (const [slug, target] of Object.entries(expected)) {
      expect(targetOf(`/${slug}/`), `wrong target for ${slug}`).toBe(target);
    }
  });
});
