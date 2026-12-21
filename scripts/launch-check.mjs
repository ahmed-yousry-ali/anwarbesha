import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const TOP_SERVICES = [
  { file: 'ac-cleaning.md', label: 'تنظيف مكيفات' },
  { file: 'sofa-cleaning.md', label: 'تنظيف كنب' },
  { file: 'pest-control.md', label: 'مكافحة حشرات' },
  { file: 'majlis-cleaning.md', label: 'تنظيف مجالس' },
  { file: 'home-cleaning.md', label: 'تنظيف منازل' },
];

const PLACEHOLDER_PATTERNS = [
  { needle: 'data-placeholder', label: 'data-placeholder' },
  { needle: 'صورة حقيقية:', label: 'صورة حقيقية:' },
  { needle: '[؟]', label: '[؟]' },
];
const PH_CLASS = /class=["'](?:[^"']*\s)?ph(?:\s[^"']*)?["']/;
const PENDING_CELLS = new Set(['', '-', '—', '–', 'TODO', 'غير محدد', 'قيد الانتظار', '[؟]']);

/**
 * Pure launch gate used by the CLI script and by tests.
 * Returns a list of Arabic error messages; an empty list means ready to launch.
 *
 * @param {{
 *   logoExists: boolean;
 *   heroExists: boolean;
 *   missingServiceImages: string[];
 *   provenanceOk: boolean;
 *   placeholdersInDist: string[];
 * }} input
 * @returns {string[]}
 */
export function validateLaunch(input) {
  const errors = [];
  if (!input.logoExists) {
    errors.push('اللوجو الرسمي غير موجود: أضف src/assets/logo.svg أو logo.png قبل الإطلاق');
  }
  if (!input.heroExists) {
    errors.push('صورة الهيرو (homeHero) غير موجودة في src/assets/uploads/');
  }
  for (const service of input.missingServiceImages ?? []) {
    errors.push(`صورة الخدمة غير موجودة أو غير مربوطة في الواجهة: ${service}`);
  }
  if (!input.provenanceOk) {
    errors.push('توثيق الصور في docs/media/PROVENANCE.md غير مكتمل: لازم سطر مكتمل لكل صورة مستخدمة');
  }
  for (const hit of input.placeholdersInDist ?? []) {
    errors.push(`عنصر ممنوع الظهور للزوار في dist: ${hit}`);
  }
  return errors;
}

function readFrontmatter(markdown) {
  return markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
}

function parseServiceImageKey(markdown) {
  const fm = readFrontmatter(markdown);
  const block = fm.match(/^image:\s*\r?\n((?:\s+.*\r?\n?)+)/m)?.[1] ?? '';
  const key = block.match(/^\s+key:\s*["']?([^"'\r\n]+?)["']?\s*$/m)?.[1];
  return key?.trim() || null;
}

function parseHeroKey() {
  const source = readFileSync('src/data/site-media.ts', 'utf8');
  const block = source.match(/export const homeHero\s*=\s*\{([\s\S]*?)\}/)?.[1] ?? '';
  const key = block.match(/key:\s*["']([^"']+)["']/)?.[1];
  return key?.trim() || null;
}

function logoExists() {
  if (!existsSync('src/assets')) return false;
  return readdirSync('src/assets').some((name) => /^logo\.(svg|png|webp|jpe?g)$/i.test(name));
}

function uploadExists(key) {
  if (!key) return false;
  const base = key.split(/[\\/]/).pop();
  return Boolean(base) && existsSync(join('src/assets/uploads', base));
}

function walkHtml(dir) {
  if (!existsSync(dir)) return [];
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) files.push(full.replaceAll('\\', '/'));
  }
  return files;
}

function scanPlaceholders() {
  if (!existsSync('dist')) return ['dist غير مبني: شغّل npm run build أولاً'];
  const hits = [];
  for (const file of walkHtml('dist')) {
    const html = readFileSync(file, 'utf8');
    for (const { needle, label } of PLACEHOLDER_PATTERNS) {
      if (html.includes(needle)) hits.push(`${file}: ${label}`);
    }
    if (PH_CLASS.test(html)) hits.push(`${file}: class="ph"`);
  }
  return hits;
}

function parseProvenanceRows() {
  if (!existsSync('docs/media/PROVENANCE.md')) return null;
  const doc = readFileSync('docs/media/PROVENANCE.md', 'utf8');
  const rows = new Map();
  for (const line of doc.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;
    const cells = trimmed
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());
    if (cells.length < 7) continue;
    if (cells[0] === 'الملف' || /^-+$/.test(cells[0].replace(/[:\s]/g, ''))) continue;
    const file = cells[0].replace(/^`|`$/g, '').split(/[\\/]/).pop();
    rows.set(file, cells);
  }
  return rows;
}

function checkProvenance(rows, usedFiles) {
  if (!rows) return ['docs/media/PROVENANCE.md غير موجود'];
  const issues = [];
  for (const file of usedFiles) {
    const cells = rows.get(file.split(/[\\/]/).pop());
    if (!cells) {
      issues.push(`لا يوجد سطر في PROVENANCE.md للصورة: ${file}`);
      continue;
    }
    const incomplete = cells.slice(1).some((cell) => PENDING_CELLS.has(cell));
    if (incomplete) issues.push(`سطر PROVENANCE.md ناقص البيانات للصورة: ${file}`);
  }
  return issues;
}

function runCli() {
  const heroKey = parseHeroKey();
  const heroExists = uploadExists(heroKey);
  const missingServiceImages = [];
  const usedFiles = [];

  if (heroKey) usedFiles.push(heroKey);

  for (const service of TOP_SERVICES) {
    const path = join('src/content/services', service.file);
    const key = existsSync(path) ? parseServiceImageKey(readFileSync(path, 'utf8')) : null;
    if (!key) {
      missingServiceImages.push(`${service.label} (${service.file}): لا يوجد image.key في الواجهة`);
      continue;
    }
    usedFiles.push(key);
    if (!uploadExists(key)) {
      missingServiceImages.push(`${service.label} (${service.file}): الملف ${key} غير موجود في src/assets/uploads/`);
    }
  }

  // Any additional service images already wired in frontmatter also need provenance.
  if (existsSync('src/content/services')) {
    for (const name of readdirSync('src/content/services').filter((f) => f.endsWith('.md'))) {
      if (TOP_SERVICES.some((s) => s.file === name)) continue;
      const key = parseServiceImageKey(readFileSync(join('src/content/services', name), 'utf8'));
      if (key) usedFiles.push(key);
    }
  }

  const provenanceIssues = checkProvenance(parseProvenanceRows(), [...new Set(usedFiles)]);
  const input = {
    logoExists: logoExists(),
    heroExists,
    missingServiceImages,
    provenanceOk: provenanceIssues.length === 0,
    placeholdersInDist: scanPlaceholders(),
  };
  const errors = validateLaunch(input);

  if (errors.length > 0) {
    console.error('بوابة الإطلاق: فيه نواقص لازم تتصلح قبل النشر:');
    for (const error of errors) console.error(`- ${error}`);
    if (!input.provenanceOk) {
      for (const issue of provenanceIssues) console.error(`  • ${issue}`);
    }
    process.exit(1);
  }
  console.log('بوابة الإطلاق: كل المطلوب موجود وجاهز للنشر.');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) runCli();
