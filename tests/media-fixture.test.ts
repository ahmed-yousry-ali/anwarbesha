import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  rmdirSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import * as cheerio from 'cheerio';
import sharp from 'sharp';
import {
  checkRepo,
  parseHeroKey,
  parseServiceImageKey,
} from '../scripts/launch-check.mjs';
import { copyTree } from './helpers/copy-tree';

const repoRoot = process.cwd();
const astroBin = join(repoRoot, 'node_modules', 'astro', 'bin', 'astro.mjs');
const launchCheckBin = join(repoRoot, 'scripts', 'launch-check.mjs');

let fixtureRoot = '';
let nodeModulesLink = '';

const captionsKey = 'captions/تجربة-تنظيف-مجلس.vtt';

const SERVICE_FILES = [
  'ac-cleaning.md',
  'sofa-cleaning.md',
  'pest-control.md',
  'majlis-cleaning.md',
  'home-cleaning.md',
];

function put(rel: string, content: string | Buffer) {
  const full = join(fixtureRoot, rel);
  mkdirSync(join(full, '..'), { recursive: true });
  writeFileSync(full, content);
}

function walkHtml(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) files.push(full.replaceAll('\\', '/'));
  }
  return files;
}

beforeAll(async () => {
  fixtureRoot = mkdtempSync(join(tmpdir(), 'anwarbesha-media-fixture-'));
  for (const item of ['src', 'public', 'docs', 'package.json', 'astro.config.mjs', 'tsconfig.json']) {
    copyTree(join(repoRoot, item), join(fixtureRoot, item));
  }
  nodeModulesLink = join(fixtureRoot, 'node_modules');
  symlinkSync(
    join(repoRoot, 'node_modules'),
    nodeModulesLink,
    process.platform === 'win32' ? 'junction' : 'dir',
  );

  const heroKey = parseHeroKey(fixtureRoot);
  const serviceKeys = SERVICE_FILES.map((file) =>
    parseServiceImageKey(readFileSync(join(fixtureRoot, 'src/content/services', file), 'utf8')),
  );
  // Pest control legitimately has no image (no real photo available yet);
  // the other four priority services must have keys.
  const presentKeys = serviceKeys.filter((key): key is string => Boolean(key));
  if (!heroKey || presentKeys.length < 4) {
    throw new Error('Fixture setup failed: image keys missing from copied sources');
  }
  const keys = presentKeys;
  const posterKey = keys[2];
  const galleryKey = keys[1];
  const videoKey = 'videos/تجربة-تنظيف-مجلس.mp4';

  // Test-only fixture images generated inside the temp directory; never written to the repo.
  for (const key of new Set([heroKey, ...keys])) {
    await sharp({ create: { width: 1200, height: 900, channels: 3, background: { r: 36, g: 87, b: 230 } } })
      .webp()
      .toFile(join(fixtureRoot, 'src/assets/uploads', key));
  }
  await sharp({ create: { width: 200, height: 60, channels: 4, background: { r: 36, g: 87, b: 230, alpha: 1 } } })
    .png()
    .toFile(join(fixtureRoot, 'src/assets/logo.png'));

  put(
    'src/data/work.ts',
    `export interface WorkItem {
  type: 'image' | 'video';
  key: string;
  alt: string;
  caption: string;
  neighbourhood: string;
  date: string;
  poster?: { key: string; alt: string };
  captions?: string;
}

export const workItems: WorkItem[] = [
  {
    type: 'image',
    key: '${galleryKey}',
    alt: 'غسيل كنب من أنوار بيشة في بيشة',
    caption: 'غسيل كنب',
    neighbourhood: 'الحي الأول',
    date: '2026-12-21',
  },
  {
    type: 'video',
    key: '${videoKey}',
    alt: 'فيديو تنظيف مجلس في بيشة',
    caption: 'تنظيف مجلس',
    neighbourhood: 'حي النخيل',
    date: '2026-12-20',
    poster: { key: '${posterKey}', alt: 'مجلس بعد التنظيف' },
    captions: '${captionsKey}',
  },
];
`,
  );
  put(`public/media/${videoKey}`, Buffer.from('fixture-video-bytes'));
  put(
    `public/media/${captionsKey}`,
    'WEBVTT\n\n00:00.000 --> 00:01.000\nتنظيف المجلس خطوة بخطوة\n',
  );

  const usedFiles = [heroKey, ...keys, videoKey];
  const rows = usedFiles.map(
    (file) =>
      `| \`${file}\` | صاحب الشركة | تنظيف | الحي | 2026-12-21 | نعم | 1200×900 WebP |`,
  );
  put(
    'docs/media/PROVENANCE.md',
    [
      '# توثيق الصور',
      '',
      '| الملف | المصدر (صاحب الشركة) | نوع الشغل | الحي | التاريخ | إذن النشر | الأبعاد/الصيغة |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      ...rows,
      '',
    ].join('\n'),
  );

  const build = spawnSync(process.execPath, [astroBin, 'build'], {
    cwd: fixtureRoot,
    env: { ...process.env, PUBLIC_PREVIEW: 'false' },
    encoding: 'utf8',
    timeout: 120000,
  });
  if (build.status !== 0) {
    throw new Error(`Fixture astro build failed (${build.status}):\n${build.stdout}\n${build.stderr}`);
  }
}, 150000);

afterAll(() => {
  if (!fixtureRoot) return;
  try {
    if (nodeModulesLink && existsSync(nodeModulesLink)) {
      if (process.platform === 'win32') rmdirSync(nodeModulesLink);
      else unlinkSync(nodeModulesLink);
    }
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
});

describe('fixture build with real image files (temp dir only)', () => {
  it('emits real <img> elements for logo, hero, services and gallery and satisfies the hygiene contract', () => {
    expect(existsSync(join(fixtureRoot, 'dist/index.html'))).toBe(true);
    const pages = walkHtml(join(fixtureRoot, 'dist'));
    expect(pages.length).toBeGreaterThanOrEqual(18);

    let imgCount = 0;
    for (const file of pages) {
      const $ = cheerio.load(readFileSync(file, 'utf8'));
      $('img').each((_, el) => {
        imgCount += 1;
        const img = $(el);
        const where = `${file} <img src="${img.attr('src') ?? ''}">`;
        expect((img.attr('alt') ?? '').trim().length, `${where} alt`).toBeGreaterThan(0);
        expect(Number(img.attr('width')), `${where} width`).toBeGreaterThan(0);
        expect(Number(img.attr('height')), `${where} height`).toBeGreaterThan(0);
        expect(['lazy', 'eager'], `${where} loading`).toContain(img.attr('loading'));
        expect(img.attr('src') ?? '', `${where} local src`).not.toMatch(/^(https?:)?\/\//);
        const srcset = img.attr('srcset');
        if (srcset) {
          for (const candidate of srcset.split(',')) {
            expect(candidate.trim(), `${where} local srcset`).not.toMatch(/^(https?:)?\/\//);
          }
        }
      });
    }
    // 18 pages x logo + hero + 4 required priority service images (pest control is optional) + 1 gallery image.
    expect(imgCount).toBeGreaterThanOrEqual(24);

    const home = cheerio.load(readFileSync(join(fixtureRoot, 'dist/index.html'), 'utf8'));
    expect(home('header a.logo img').length).toBe(1);
    expect(home('header a.logo').text().trim()).toBe('أنوار بيشة');
    expect(home('.blob img').length).toBe(1);
    expect(home('.work-gallery img').length).toBe(1);
    expect(home('.work-gallery video').attr('preload')).toBe('none');
    expect(home('.work-gallery video').attr('loading')).toBeUndefined();
    expect(home('.work-gallery video').attr('poster')).toBeTruthy();
    expect(home('.work-gallery video').attr('width')).toBeTruthy();
    expect(home('.work-gallery video').attr('height')).toBeTruthy();
    const track = home('.work-gallery video track');
    expect(track.length).toBe(1);
    expect(track.attr('kind')).toBe('captions');
    expect(track.attr('srclang')).toBe('ar');
    expect(track.attr('label')).toBe('عربي');
    expect(decodeURIComponent(track.attr('src') ?? '')).toBe(`/media/${captionsKey}`);
    expect(existsSync(join(fixtureRoot, 'dist/media', captionsKey))).toBe(true);
    // With a visible gallery item the header renders the /#work link and the section blurb mentions both types.
    const headerHrefs = home('header nav a')
      .map((_, a) => decodeURIComponent(home(a).attr('href') ?? ''))
      .get();
    expect(headerHrefs).toContain('/#work');
    expect(home('#work').length).toBe(1);
    expect(home('#work').text()).toContain('صور وفيديوهات من شغل حقيقي');

    for (const slug of [
      'تنظيف-مكيفات-ببيشة',
      'تنظيف-كنب-ببيشة',
      'تنظيف-مجالس-ببيشة',
      'تنظيف-منازل-ببيشة',
    ]) {
      const $ = cheerio.load(readFileSync(join(fixtureRoot, 'dist', slug, 'index.html'), 'utf8'));
      expect($('.service-media img').length, `${slug} service image`).toBe(1);
      expect($('.service-media img').attr('alt')?.length ?? 0).toBeGreaterThan(0);
    }
    const pest = cheerio.load(
      readFileSync(join(fixtureRoot, 'dist', 'مكافحة-حشرات-ببيشة', 'index.html'), 'utf8'),
    );
    expect(pest('.service-media').length, 'pest control renders without an image').toBe(0);

    for (const file of pages) {
      const html = readFileSync(file, 'utf8');
      expect(html, `${file} placeholder`).not.toContain('data-placeholder');
      expect(html, `${file} class ph`).not.toMatch(
        /class=["'](?:[^"']*\s)?ph(?:\s[^"']*)?["']/,
      );
    }
  });

  it('passes launch-check in the temp fixture, including gallery provenance and video existence', () => {
    const result = checkRepo(fixtureRoot);
    expect(result.errors).toEqual([]);
    expect(result.input.missingWorkMedia).toEqual([]);
    expect(result.input.provenanceOk).toBe(true);

    const cli = spawnSync(process.execPath, [launchCheckBin], {
      cwd: fixtureRoot,
      encoding: 'utf8',
    });
    expect(cli.status, cli.stderr).toBe(0);
    expect(cli.stdout).toContain('جاهز للنشر');
  });
});
