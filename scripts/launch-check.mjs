import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Top services that must ship with a real image. Pest control is optional
// until the owner can supply a real photo of that work (no stock/placeholder
// image is allowed); if an image key is later declared it is still validated.
const TOP_SERVICES = [
  { file: 'ac-cleaning.md', label: 'تنظيف مكيفات' },
  { file: 'sofa-cleaning.md', label: 'تنظيف كنب' },
  { file: 'pest-control.md', label: 'مكافحة حشرات', imageOptional: true },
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
 *   missingWorkMedia?: string[];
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
  for (const item of input.missingWorkMedia ?? []) {
    errors.push(`وسائط «من شغلنا» غير موجودة أو ناقصة: ${item}`);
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

function yamlScalar(raw) {
  const value = raw.trim();
  if (!value) return null;
  const quoted = value.match(/^"([^"]*)"|^'([^']*)'/);
  if (quoted) return (quoted[1] ?? quoted[2] ?? '').trim() || null;
  const plain = value.replace(/\s+#.*$/, '').trim();
  return plain || null;
}

function keyFromFlowOrBlock(text) {
  const match = text.match(
    /(?:^|[,{\s])key\s*:\s*(?:"([^"]+)"|'([^']+)'|([^,}\r\n#]+))/,
  );
  if (!match) return null;
  return (match[1] ?? match[2] ?? match[3] ?? '').trim() || null;
}

/**
 * Reads image.key from a service Markdown frontmatter.
 * Supports both block YAML (`image:\n  key: ...`) and inline flow YAML
 * (`image: { key: "...", alt: "..." }`), since both are valid per content.config.ts.
 *
 * @param {string} markdown
 * @returns {string | null}
 */
export function parseServiceImageKey(markdown) {
  const fm = readFrontmatter(markdown);
  const inline = fm.match(/^image:[ \t]*(\{[\s\S]*?\})[ \t]*(?:#.*)?$/m);
  if (inline) return keyFromFlowOrBlock(inline[1]);
  const block = fm.match(/^image:[ \t]*(?:#.*)?\r?\n((?:[ \t]+.*\r?\n?)*)/m)?.[1] ?? '';
  if (!block) return null;
  const keyLine = block.match(/^[ \t]+key[ \t]*:[ \t]*(.+?)[ \t]*$/m);
  return keyLine ? yamlScalar(keyLine[1]) : null;
}

/** Extract the homeHero key from the source text of src/data/site-media.ts. */
export function extractHeroKey(source) {
  const block = source.match(/export const homeHero\s*=\s*\{([\s\S]*?)\}/)?.[1] ?? '';
  const keyMatch = block.match(
    /\bkey\s*:\s*(?:"([^"]+)"|'([^']+)'|`([^`]+)`|([^,\r\n}]+))/,
  );
  if (!keyMatch) return null;
  return (keyMatch[1] ?? keyMatch[2] ?? keyMatch[3] ?? keyMatch[4] ?? '').trim() || null;
}

/** Reads homeHero.key from <root>/src/data/site-media.ts. */
export function parseHeroKey(root = process.cwd()) {
  const path = join(root, 'src/data/site-media.ts');
  if (!existsSync(path)) return null;
  return extractHeroKey(readFileSync(path, 'utf8'));
}

/** Extract top-level `{ ... }` object literals from an array literal source. */
function extractTopLevelObjects(arraySource) {
  const objects = [];
  let i = 0;
  let arrayDepth = 0;
  let objectDepth = 0;
  let start = -1;
  let quote = null;
  while (i < arraySource.length) {
    const ch = arraySource[i];
    const next = arraySource[i + 1];
    if (quote) {
      if (ch === '\\') i += 2;
      else {
        if (ch === quote) quote = null;
        i += 1;
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      const nl = arraySource.indexOf('\n', i);
      i = nl === -1 ? arraySource.length : nl + 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      const end = arraySource.indexOf('*/', i + 2);
      i = end === -1 ? arraySource.length : end + 2;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === '[') {
      arrayDepth += 1;
      i += 1;
      continue;
    }
    if (ch === ']') {
      arrayDepth -= 1;
      if (arrayDepth <= 0) break;
      i += 1;
      continue;
    }
    if (ch === '{') {
      if (arrayDepth === 1 && objectDepth === 0) start = i;
      if (arrayDepth === 1) objectDepth += 1;
      i += 1;
      continue;
    }
    if (ch === '}') {
      if (arrayDepth === 1) {
        objectDepth -= 1;
        if (objectDepth === 0 && start !== -1) {
          objects.push(arraySource.slice(start, i + 1));
          start = -1;
        }
      }
      i += 1;
      continue;
    }
    i += 1;
  }
  return objects;
}

function stringField(source, field) {
  const match = source.match(
    new RegExp(
      `(?:^|[,{\\s])${field}\\s*:\\s*(?:"([^"]*)"|'([^']*)'|\`([^\`]*)\`|([^,}\\r\\n]+))`,
    ),
  );
  if (!match) return null;
  return (match[1] ?? match[2] ?? match[3] ?? match[4] ?? '').trim() || null;
}

/**
 * Parses the `workItems` array from src/data/work.ts source text.
 * Returns one record per item with its image/video key, optional poster key and optional captions path.
 *
 * @param {string} source
 * @returns {{ type: string | null, key: string | null, posterKey: string | null, captions: string | null }[]}
 */
export function parseWorkItems(source) {
  const decl = source.match(/^[ \t]*export const workItems\b[^=]*=\s*\[/m);
  if (!decl || decl.index === undefined) return [];
  const arrayStart = decl.index + decl[0].lastIndexOf('[');
  const arraySource = source.slice(arrayStart);
  const objects = extractTopLevelObjects(arraySource);
  return objects.map((obj) => {
    const posterMatch = obj.match(/poster\s*:\s*\{([\s\S]*?)\}/);
    const withoutPoster = posterMatch ? obj.replace(posterMatch[0], '') : obj;
    return {
      type: stringField(withoutPoster, 'type'),
      key: stringField(withoutPoster, 'key'),
      posterKey: posterMatch ? keyFromFlowOrBlock(posterMatch[1]) : null,
      captions: stringField(withoutPoster, 'captions'),
    };
  });
}

/** Reads docs/media/PROVENANCE.md table rows keyed by file basename. */
export function parseProvenanceRows(root = process.cwd()) {
  const path = join(root, 'docs/media/PROVENANCE.md');
  if (!existsSync(path)) return null;
  const doc = readFileSync(path, 'utf8');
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
    if (cells[0] === 'الملف') continue;
    if (cells.every((cell) => /^:?-{3,}:?$/.test(cell))) continue;
    const file = cells[0].replace(/^`|`$/g, '').split(/[\\/]/).pop();
    if (file) rows.set(file, cells);
  }
  return rows;
}

/** Checks that every used media file has a complete provenance row. */
export function checkProvenance(rows, usedFiles) {
  if (!rows) return ['docs/media/PROVENANCE.md غير موجود'];
  const issues = [];
  for (const file of usedFiles) {
    const basename = file.split(/[\\/]/).pop() ?? file;
    const cells = rows.get(basename);
    if (!cells) {
      issues.push(`لا يوجد سطر في PROVENANCE.md للصورة: ${file}`);
      continue;
    }
    const incomplete = cells.slice(1).some((cell) => PENDING_CELLS.has(cell));
    if (incomplete) issues.push(`سطر PROVENANCE.md ناقص البيانات للصورة: ${file}`);
  }
  return issues;
}

function decodePart(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

/** True when <root>/src/assets/logo.(svg|png|webp|jpg|jpeg) exists. */
export function logoExists(root = process.cwd()) {
  const dir = join(root, 'src/assets');
  if (!existsSync(dir)) return false;
  return readdirSync(dir).some((name) => /^logo\.(svg|png|webp|jpe?g)$/i.test(name));
}

/** True when the key exists as a real file in <root>/src/assets/uploads/. */
export function uploadExists(root, key) {
  if (!key) return false;
  const base = decodePart(key.split(/[\\/]/).pop() ?? '');
  if (!base) return false;
  return existsSync(join(root, 'src/assets/uploads', base));
}

/** True when a gallery video key exists as a file under <root>/public/media/. */
export function publicMediaExists(root, key) {
  if (!key) return false;
  const parts = key.split('/').filter(Boolean).map(decodePart);
  if (parts.length === 0 || parts.some((part) => part === '..' || part === '.')) return false;
  const path = join(root, 'public/media', ...parts);
  if (!existsSync(path)) return false;
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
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

/** Scans <root>/dist/**\/*.html for banned placeholder markup or copy. */
export function scanPlaceholders(root = process.cwd()) {
  const dist = join(root, 'dist');
  if (!existsSync(dist)) return ['dist غير مبني: شغّل npm run build أولاً'];
  const hits = [];
  for (const file of walkHtml(dist)) {
    const html = readFileSync(file, 'utf8');
    const relative = file.slice(dist.length + 1).replaceAll('\\', '/');
    for (const { needle, label } of PLACEHOLDER_PATTERNS) {
      if (html.includes(needle)) hits.push(`dist/${relative}: ${label}`);
    }
    if (PH_CLASS.test(html)) hits.push(`dist/${relative}: class="ph"`);
  }
  return hits;
}

/**
 * Full repository inspection used by the CLI.
 * Returns the structured input passed to validateLaunch plus the errors and provenance details.
 */
export function checkRepo(root = process.cwd()) {
  const heroKey = parseHeroKey(root);
  const heroExists = uploadExists(root, heroKey);
  const missingServiceImages = [];
  const missingWorkMedia = [];
  const usedFiles = [];

  if (heroKey) usedFiles.push(heroKey);

  const servicesDir = join(root, 'src/content/services');
  const topByFile = new Map(TOP_SERVICES.map((service) => [service.file, service]));
  const serviceFiles = existsSync(servicesDir)
    ? readdirSync(servicesDir).filter((name) => name.endsWith('.md'))
    : [];

  for (const service of TOP_SERVICES) {
    if (!serviceFiles.includes(service.file)) {
      missingServiceImages.push(`${service.label} (${service.file}): الملف غير موجود في src/content/services/`);
    }
  }

  for (const name of serviceFiles) {
    const markdown = readFileSync(join(servicesDir, name), 'utf8');
    const key = parseServiceImageKey(markdown);
    const top = topByFile.get(name);
    if (!key) {
      if (top && !top.imageOptional) {
        missingServiceImages.push(`${top.label} (${name}): لا يوجد image.key في الواجهة`);
      }
      continue;
    }
    usedFiles.push(key);
    if (!uploadExists(root, key)) {
      const label = top ? `${top.label} (${name})` : name;
      missingServiceImages.push(`${label}: الملف ${key} غير موجود في src/assets/uploads/`);
    }
  }

  const workPath = join(root, 'src/data/work.ts');
  if (existsSync(workPath)) {
    const workItems = parseWorkItems(readFileSync(workPath, 'utf8'));
    for (const item of workItems) {
      const keyLabel = item.key ?? 'بدون key';
      if (item.type === 'image') {
        if (!item.key) {
          missingWorkMedia.push('عنصر صورة في «من شغلنا» بدون key');
          continue;
        }
        usedFiles.push(item.key);
        if (!uploadExists(root, item.key)) {
          missingWorkMedia.push(`صورة «من شغلنا» (${item.key}): الملف غير موجود في src/assets/uploads/`);
        }
      } else if (item.type === 'video') {
        if (!item.key) {
          missingWorkMedia.push('عنصر فيديو في «من شغلنا» بدون key');
        } else {
          usedFiles.push(item.key);
          if (!publicMediaExists(root, item.key)) {
            missingWorkMedia.push(`فيديو «من شغلنا» (${item.key}): الملف غير موجود في public/media/`);
          }
        }
        if (!item.posterKey) {
          missingWorkMedia.push(`فيديو «من شغلنا» (${keyLabel}): يحتاج صورة poster في الواجهة`);
        } else {
          usedFiles.push(item.posterKey);
          if (!uploadExists(root, item.posterKey)) {
            missingWorkMedia.push(
              `بوستر فيديو «من شغلنا» (${item.posterKey}): الملف غير موجود في src/assets/uploads/`,
            );
          }
        }
        if (!item.captions) {
          missingWorkMedia.push(
            `فيديو «من شغلنا» (${keyLabel}): يحتاج ملف ترجمة نصية WebVTT في حقل captions`,
          );
        } else if (!publicMediaExists(root, item.captions)) {
          missingWorkMedia.push(
            `ملف ترجمة فيديو «من شغلنا» (${item.captions}): الملف غير موجود في public/media/`,
          );
        }
      } else {
        missingWorkMedia.push(`عنصر «من شغلنا» (${keyLabel}) نوعه غير معروف: ${item.type ?? 'بدون نوع'}`);
      }
    }
  }

  const provenanceIssues = checkProvenance(
    parseProvenanceRows(root),
    [...new Set(usedFiles)],
  );
  const input = {
    logoExists: logoExists(root),
    heroExists,
    missingServiceImages,
    missingWorkMedia,
    provenanceOk: provenanceIssues.length === 0,
    placeholdersInDist: scanPlaceholders(root),
  };
  const errors = validateLaunch(input);
  return { input, errors, provenanceIssues };
}

function runCli() {
  const { input, errors, provenanceIssues } = checkRepo(process.cwd());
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
