import { copyFileSync, lstatSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Recursively copy a file or directory tree.
 * Used by fixture tests instead of fs.cpSync, which can crash on Node 24
 * when the source path contains non-ASCII characters (e.g. an Arabic folder).
 */
export function copyTree(src: string, dest: string): void {
  const stat = lstatSync(src);
  if (stat.isDirectory()) {
    mkdirSync(dest, { recursive: true });
    for (const entry of readdirSync(src, { withFileTypes: true })) {
      copyTree(join(src, entry.name), join(dest, entry.name));
    }
  } else if (stat.isFile()) {
    copyFileSync(src, dest);
  }
}
