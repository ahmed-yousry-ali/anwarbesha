import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as cheerio from 'cheerio';
import { validateLaunch } from '../scripts/launch-check.mjs';

const cleanLaunch = {
  logoExists: true,
  heroExists: true,
  missingServiceImages: [] as string[],
  provenanceOk: true,
  placeholdersInDist: [] as string[],
  missingWorkMedia: [] as string[],
};

describe('validateLaunch', () => {
  it('returns no errors when every launch asset and provenance row is present', () => {
    expect(validateLaunch(cleanLaunch)).toEqual([]);
  });

  it('reports a missing logo', () => {
    const errors = validateLaunch({ ...cleanLaunch, logoExists: false });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/اللوجو/);
    expect(errors[0]).toMatch(/logo/);
  });

  it('reports a missing home hero image', () => {
    const errors = validateLaunch({ ...cleanLaunch, heroExists: false });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/الهيرو/);
  });

  it('reports every missing top-five service image', () => {
    const errors = validateLaunch({
      ...cleanLaunch,
      missingServiceImages: ['تنظيف مكيفات', 'تنظيف كنب'],
    });
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain('تنظيف مكيفات');
    expect(errors[1]).toContain('تنظيف كنب');
    expect(errors.every((e: string) => /[\u0600-\u06FF]/.test(e))).toBe(true);
  });

  it('reports incomplete provenance', () => {
    const errors = validateLaunch({ ...cleanLaunch, provenanceOk: false });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('PROVENANCE.md');
  });

  it('reports missing or broken "من شغلنا" media items', () => {
    const errors = validateLaunch({
      ...cleanLaunch,
      missingWorkMedia: [
        'صورة «من شغلنا» (صورة-خاطئة.webp): الملف غير موجود في src/assets/uploads/',
        'فيديو «من شغلنا» (videos/مفقود.mp4): الملف غير موجود في public/media/',
      ],
    });
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain('من شغلنا');
    expect(errors[0]).toContain('صورة-خاطئة.webp');
    expect(errors[1]).toContain('public/media/');
  });

  it('reports every banned placeholder found in dist', () => {
    const errors = validateLaunch({
      ...cleanLaunch,
      placeholdersInDist: ['index.html: data-placeholder', 'dist/x/index.html: [؟]'],
    });
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain('index.html: data-placeholder');
    expect(errors[1]).toContain('[؟]');
  });

  it('aggregates all problems into one Arabic list', () => {
    const errors = validateLaunch({
      logoExists: false,
      heroExists: false,
      missingServiceImages: ['تنظيف مجالس'],
      provenanceOk: false,
      placeholdersInDist: ['a.html: class="ph"'],
    });
    expect(errors).toHaveLength(5);
    for (const error of errors) expect(error).toMatch(/[\u0600-\u06FF]/);
  });
});

function htmlFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...htmlFiles(full));
    else if (entry.name.endsWith('.html')) out.push(full.replaceAll('\\', '/'));
  }
  return out;
}

const pages = htmlFiles('dist');

describe('production build media hygiene', () => {
  it('builds HTML pages to inspect', () => {
    expect(pages.length).toBeGreaterThanOrEqual(18);
  });

  it('renders every <img> with alt, width, height, loading and a local src', () => {
    for (const file of pages) {
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      $('img').each((_, el) => {
        const img = $(el);
        const where = `${file} <img src="${img.attr('src') ?? ''}">`;
        expect((img.attr('alt') ?? '').trim().length, `${where} alt`).toBeGreaterThan(0);
        expect(Number(img.attr('width')), `${where} width`).toBeGreaterThan(0);
        expect(Number(img.attr('height')), `${where} height`).toBeGreaterThan(0);
        expect(['lazy', 'eager'], `${where} loading`).toContain(img.attr('loading'));
        const src = img.attr('src') ?? '';
        expect(src, `${where} local src`).not.toMatch(/^(https?:)?\/\//);
        const srcset = img.attr('srcset');
        if (srcset) {
          for (const candidate of srcset.split(',')) {
            expect(candidate.trim(), `${where} local srcset`).not.toMatch(/^(https?:)?\/\//);
          }
        }
      });
    }
  });

  it('ships no visible placeholder markup or placeholder copy', () => {
    for (const file of pages) {
      const html = readFileSync(file, 'utf8');
      expect(html, `${file} class="ph"`).not.toMatch(
        /class=["'](?:[^"']*\s)?ph(?:\s[^"']*)?["']/,
      );
      expect(html, `${file} data-placeholder`).not.toContain('data-placeholder');
      expect(html, `${file} صورة حقيقية:`).not.toContain('صورة حقيقية:');
      expect(html, `${file} [؟]`).not.toContain('[؟]');
    }
  });

  it('ships the 1200x630 real-photo OG image and the schema logo', () => {
    expect(existsSync('public/images/og-default.jpg')).toBe(true);
    expect(existsSync('dist/images/og-default.jpg')).toBe(true);
    const jpg = readFileSync('public/images/og-default.jpg');
    expect(jpg[0]).toBe(0xff);
    expect(jpg[1]).toBe(0xd8);
    let offset = 2;
    let dims: { width: number; height: number } | null = null;
    while (offset < jpg.length) {
      if (jpg[offset] !== 0xff) break;
      const marker = jpg[offset + 1];
      const len = jpg.readUInt16BE(offset + 2);
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        dims = { height: jpg.readUInt16BE(offset + 5), width: jpg.readUInt16BE(offset + 7) };
        break;
      }
      offset += 2 + len;
    }
    expect(dims).toEqual({ width: 1200, height: 630 });
    expect(existsSync('public/images/logo.png')).toBe(true);
    expect(existsSync('dist/images/logo.png')).toBe(true);
    const logo = readFileSync('public/images/logo.png');
    expect(logo.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  });

  it('has a provenance template with the required columns', () => {
    expect(existsSync('docs/media/PROVENANCE.md')).toBe(true);
    const doc = readFileSync('docs/media/PROVENANCE.md', 'utf8');
    for (const column of [
      'الملف',
      'المصدر (صاحب الشركة)',
      'نوع الشغل',
      'الحي',
      'التاريخ',
      'إذن النشر',
      'الأبعاد/الصيغة',
    ]) {
      expect(doc).toContain(column);
    }
  });
});
