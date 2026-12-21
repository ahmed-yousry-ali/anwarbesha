import { afterEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  checkProvenance,
  checkRepo,
  extractHeroKey,
  logoExists,
  parseHeroKey,
  parseProvenanceRows,
  parseServiceImageKey,
  parseWorkItems,
  publicMediaExists,
  scanPlaceholders,
  uploadExists,
} from '../scripts/launch-check.mjs';

const tempRoots: string[] = [];

afterEach(() => {
  for (const root of tempRoots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function makeTemp(): string {
  const root = mkdtempSync(join(tmpdir(), 'anwarbesha-launch-'));
  tempRoots.push(root);
  return root;
}

function put(root: string, rel: string, content: string | Buffer = 'x') {
  const full = join(root, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

const SERVICE_KEYS = {
  'ac-cleaning.md': 'ac.webp',
  'sofa-cleaning.md': 'sofa.webp',
  'pest-control.md': 'pest.webp',
  'majlis-cleaning.md': 'majlis.webp',
  'home-cleaning.md': 'home.webp',
};

function serviceMd(key: string | null, inline = false) {
  const imageLine = inline
    ? `image: { key: "${key}", alt: "صورة خدمة" }`
    : key
      ? `image:\n  key: "${key}"\n  alt: "صورة خدمة"`
      : 'image:';
  return `---\ntitle: "خدمة"\n${imageLine}\n---\n\nنص الخدمة.\n`;
}

function provenanceDoc(files: string[], pendingFile?: string) {
  const rows = files.map((file) => {
    const cells = [
      `\`${file}\``,
      'صاحب الشركة',
      'تنظيف',
      'الحي',
      '2026-12-21',
      'نعم',
      '1200×900 WebP',
    ];
    if (file === pendingFile) cells[3] = 'قيد الانتظار';
    return `| ${cells.join(' | ')} |`;
  });
  return [
    '# توثيق الصور',
    '',
    '| الملف | المصدر (صاحب الشركة) | نوع الشغل | الحي | التاريخ | إذن النشر | الأبعاد/الصيغة |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

const COMPLETE_WORK = `export const workItems: WorkItem[] = [
  { type: 'image', key: 'sofa.webp', alt: 'كنب', caption: 'غسيل كنب', neighbourhood: 'الحي', date: '2026-12-21' },
  {
    type: 'video',
    key: 'videos/تجربة-تنظيف.mp4',
    alt: 'فيديو مجلس',
    caption: 'تنظيف مجلس',
    neighbourhood: '',
    date: '',
    poster: { key: 'majlis.webp', alt: 'بوستر المجلس' },
  },
];`;

function makeRepo(options: { work?: string; acInline?: boolean; provenance?: string } = {}) {
  const root = makeTemp();
  put(root, 'src/assets/logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');
  put(
    root,
    'src/data/site-media.ts',
    `export const homeHero = {\n  key: 'hero.webp',\n  alt: 'فريق أنور بيشة',\n};\n`,
  );
  put(root, 'src/assets/uploads/hero.webp', 'fake-hero');
  for (const [file, key] of Object.entries(SERVICE_KEYS)) {
    const inline = options.acInline !== false && file === 'ac-cleaning.md';
    put(root, `src/content/services/${file}`, serviceMd(key, inline));
    put(root, `src/assets/uploads/${key}`, 'fake-service');
  }
  put(root, 'src/data/work.ts', options.work ?? COMPLETE_WORK);
  put(root, 'public/media/videos/تجربة-تنظيف.mp4', 'fake-video');
  const provenanceFiles = ['hero.webp', ...Object.values(SERVICE_KEYS), 'تجربة-تنظيف.mp4'];
  put(root, 'docs/media/PROVENANCE.md', options.provenance ?? provenanceDoc(provenanceFiles));
  put(root, 'dist/index.html', '<!doctype html><html><body><p>نظيف</p></body></html>');
  return root;
}

describe('launch-check parsers', () => {
  it('parses block and inline flow image frontmatter keys', () => {
    expect(parseServiceImageKey(serviceMd('صورة-مكيف.webp'))).toBe('صورة-مكيف.webp');
    expect(parseServiceImageKey(serviceMd('صورة-مكيف.webp', true))).toBe('صورة-مكيف.webp');
    expect(
      parseServiceImageKey(`---\nimage: { alt: 'وصف', key: "inline.webp" }\n---\n`),
    ).toBe('inline.webp');
    expect(
      parseServiceImageKey(`---\nimage:\n  alt: "وصف"\n  key: 'single.webp'\n---\n`),
    ).toBe('single.webp');
    expect(parseServiceImageKey(serviceMd(null))).toBeNull();
    expect(parseServiceImageKey('no frontmatter')).toBeNull();
  });

  it('parses homeHero key from site-media source and root', () => {
    const source = `export const homeHero = {\n  key: 'hero.webp',\n  alt: 'صورة',\n};\n`;
    expect(extractHeroKey(source)).toBe('hero.webp');
    expect(extractHeroKey('export const homeHero = {};')).toBeNull();
    const root = makeRepo();
    expect(parseHeroKey(root)).toBe('hero.webp');
    expect(parseHeroKey(join(root, 'missing'))).toBeNull();
  });

  it('parses workItems image/video entries including nested poster objects', () => {
    expect(parseWorkItems('export const workItems: WorkItem[] = [];')).toEqual([]);
    const source = `// comment with { brace }
export const workItems: WorkItem[] = [
  { type: 'image', key: 'one.webp', alt: 'صورة { مع قوس }', caption: 'c', neighbourhood: 'n', date: 'd' },
  {
    type: 'video',
    key: 'videos/تجربة.mp4',
    alt: 'فيديو',
    caption: 'cap',
    poster: { key: 'poster.webp', alt: 'بوستر' },
  },
];`;
    expect(parseWorkItems(source)).toEqual([
      { type: 'image', key: 'one.webp', posterKey: null },
      { type: 'video', key: 'videos/تجربة.mp4', posterKey: 'poster.webp' },
    ]);
  });

  it('parses provenance rows and detects missing/pending rows', () => {
    const root = makeRepo();
    const rows = parseProvenanceRows(root);
    expect(rows).not.toBeNull();
    expect(rows!.has('hero.webp')).toBe(true);
    expect(checkProvenance(rows, ['hero.webp', 'ac.webp'])).toEqual([]);
    expect(checkProvenance(null, ['hero.webp'])[0]).toContain('PROVENANCE.md غير موجود');
    const missing = checkProvenance(rows, ['hero.webp', 'ghost.webp']);
    expect(missing).toHaveLength(1);
    expect(missing[0]).toContain('ghost.webp');

    const pendingRoot = makeRepo({
      provenance: provenanceDoc(['hero.webp', 'ac.webp'], 'ac.webp'),
    });
    const pending = checkProvenance(parseProvenanceRows(pendingRoot), ['hero.webp', 'ac.webp']);
    expect(pending).toHaveLength(1);
    expect(pending[0]).toContain('ناقص');
    expect(parseProvenanceRows(join(pendingRoot, 'missing'))).toBeNull();
  });

  it('checks upload and public/media existence including encoded keys and traversal', () => {
    const root = makeRepo();
    expect(uploadExists(root, 'hero.webp')).toBe(true);
    expect(uploadExists(root, 'missing.webp')).toBe(false);
    expect(uploadExists(root, null)).toBe(false);
    expect(uploadExists(root, encodeURIComponent('hero.webp'))).toBe(true);
    expect(publicMediaExists(root, 'videos/تجربة-تنظيف.mp4')).toBe(true);
    expect(publicMediaExists(root, encodeURIComponent('videos/تجربة-تنظيف.mp4'))).toBe(true);
    expect(publicMediaExists(root, 'videos/missing.mp4')).toBe(false);
    expect(publicMediaExists(root, '../package.json')).toBe(false);
    expect(publicMediaExists(root, null)).toBe(false);
    expect(logoExists(root)).toBe(true);
    expect(logoExists(join(root, 'missing'))).toBe(false);
  });

  it('scans dist for every banned placeholder pattern', () => {
    const root = makeRepo();
    expect(scanPlaceholders(root)).toEqual([]);
    put(root, 'dist/a/index.html', '<div class="ph" data-placeholder>صورة حقيقية:</div>');
    put(root, 'dist/b.html', '<p>[؟]</p><div class="x ph"></div>');
    const hits = scanPlaceholders(root);
    expect(hits.some((h) => h.includes('dist/a/index.html: data-placeholder'))).toBe(true);
    expect(hits.some((h) => h.includes('صورة حقيقية:'))).toBe(true);
    expect(hits.some((h) => h.includes('class="ph"'))).toBe(true);
    expect(hits.some((h) => h.includes('[؟]'))).toBe(true);
    expect(scanPlaceholders(join(root, 'missing'))[0]).toContain('dist غير مبني');
  });
});

describe('checkRepo and CLI', () => {
  it('passes a complete temp repo with inline service YAML and gallery image/video', () => {
    const root = makeRepo();
    const result = checkRepo(root);
    expect(result.errors).toEqual([]);
    expect(result.provenanceIssues).toEqual([]);
    expect(result.input.logoExists).toBe(true);
    expect(result.input.heroExists).toBe(true);
    expect(result.input.missingServiceImages).toEqual([]);
    expect(result.input.missingWorkMedia).toEqual([]);
    expect(result.input.placeholdersInDist).toEqual([]);
    expect(result.input.provenanceOk).toBe(true);
  });

  it('catches a typo in gallery image key, missing poster and missing video', () => {
    const badWork = `export const workItems: WorkItem[] = [
  { type: 'image', key: 'sofa-typo.webp', alt: 'كنب', caption: 'c', neighbourhood: 'n', date: 'd' },
  { type: 'video', key: 'videos/missing.mp4', alt: 'فيديو', caption: 'c', neighbourhood: '', date: '', poster: { key: 'missing-poster.webp', alt: 'p' } },
  { type: 'video', key: 'videos/تجربة-تنظيف.mp4', alt: 'بدون بوستر', caption: 'c', neighbourhood: '', date: '' },
];`;
    const root = makeRepo({
      work: badWork,
      provenance: provenanceDoc(['hero.webp', ...Object.values(SERVICE_KEYS), 'تجربة-تنظيف.mp4']),
    });
    const { errors, input, provenanceIssues } = checkRepo(root);
    expect(input.missingWorkMedia.join('\n')).toContain('sofa-typo.webp');
    expect(input.missingWorkMedia.join('\n')).toContain('videos/missing.mp4');
    expect(input.missingWorkMedia.join('\n')).toContain('missing-poster.webp');
    expect(input.missingWorkMedia.join('\n')).toContain('يحتاج صورة poster');
    expect(input.provenanceOk).toBe(false);
    expect(provenanceIssues.some((i) => i.includes('sofa-typo.webp'))).toBe(true);
    expect(errors.some((e) => e.includes('من شغلنا') && e.includes('sofa-typo.webp'))).toBe(true);
    expect(errors.some((e) => e.includes('videos/missing.mp4'))).toBe(true);
  });

  it('catches missing service images (including inline YAML) and pending provenance', () => {
    const root = makeRepo({ acInline: false });
    rmSync(join(root, 'src/assets/uploads/sofa.webp'));
    const pendingRoot = makeRepo({
      provenance: provenanceDoc(['hero.webp', ...Object.values(SERVICE_KEYS), 'تجربة-تنظيف.mp4'], 'hero.webp'),
    });
    const pending = checkRepo(pendingRoot);
    expect(pending.input.provenanceOk).toBe(false);
    expect(pending.errors.some((e) => e.includes('PROVENANCE.md'))).toBe(true);
    rmSync(join(root, 'src/assets/uploads/ac.webp'));
    const result = checkRepo(root);
    expect(result.input.missingServiceImages.join('\n')).toContain('sofa.webp');
    expect(result.input.missingServiceImages.join('\n')).toContain('ac.webp');
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('CLI exits 0 on a complete temp repo and 1 when a gallery file disappears', () => {
    const root = makeRepo();
    const script = join(process.cwd(), 'scripts', 'launch-check.mjs');
    const ok = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
    expect(ok.status, ok.stderr).toBe(0);
    expect(ok.stdout).toContain('جاهز للنشر');

    unlinkSync(join(root, 'public/media/videos/تجربة-تنظيف.mp4'));
    const bad = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain('من شغلنا');
    expect(bad.stderr).toContain('public/media/');
  });
});
