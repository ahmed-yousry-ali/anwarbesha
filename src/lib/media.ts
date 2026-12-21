import type { ImageMetadata } from 'astro';

/**
 * Real photos live in src/assets/uploads/ with descriptive Arabic file names.
 * Nothing is fetched remotely: keys are resolved against the local uploads only.
 */
const uploads = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/uploads/*.{webp,jpg,jpeg,png}',
  { eager: true },
);

const normalize = (key: string) => {
  const base = key.split(/[\\/]/).pop() ?? key;
  try {
    return decodeURIComponent(base);
  } catch {
    return base;
  }
};

const byKey = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(uploads)) {
  const meta = mod.default;
  byKey.set(normalize(path), meta);
  const rawName = path.split('/').pop();
  if (rawName) byKey.set(rawName, meta);
}

/** True when a real file with this key exists in src/assets/uploads/. */
export function hasImage(key: string): boolean {
  return byKey.has(normalize(key)) || byKey.has(key);
}

/** Returns image metadata for a key from src/assets/uploads/; throws if missing. */
export function getImage(key: string): ImageMetadata {
  const meta = byKey.get(normalize(key)) ?? byKey.get(key);
  if (!meta) {
    throw new Error(`Unknown media key: ${key}. Add the file to src/assets/uploads/.`);
  }
  return meta;
}
