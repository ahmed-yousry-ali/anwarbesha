import type { WorkItem } from '../data/work';

/**
 * True when the "من شغلنا" section will actually render with the given items.
 * Mirrors the visibility rules used by WorkGallery/WorkSection so the header
 * never links to a missing #work anchor.
 */
export function hasVisibleWorkItems(
  items: WorkItem[],
  preview: boolean,
  isImageAvailable: (key: string) => boolean,
): boolean {
  if (items.length === 0) return false;
  if (preview) return true;
  return items.some((item) =>
    item.type === 'image'
      ? isImageAvailable(item.key)
      : Boolean(item.poster && isImageAvailable(item.poster.key)),
  );
}

/** Neutral section blurb that only mentions the media types actually present. */
export function workSectionCopy(items: WorkItem[]): string {
  const hasImages = items.some((item) => item.type === 'image');
  const hasVideos = items.some((item) => item.type === 'video');
  if (hasImages && hasVideos) return 'صور وفيديوهات من شغل حقيقي، مع الحي والتاريخ.';
  if (hasVideos) return 'فيديوهات من شغل حقيقي، مع الحي والتاريخ.';
  return 'صور من شغل حقيقي، مع الحي والتاريخ.';
}

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

/**
 * Formats an ISO YYYY-MM-DD date as an Arabic-readable date ("4 يناير 2025").
 * Latin digits in an RTL line reverse the ISO hyphens visually (2025-01-04
 * renders as 04-01-2025), so the gallery needs word-order dates. Non-ISO input
 * is returned unchanged.
 */
export function formatWorkDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return date;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return date;
  }
  return `${day} ${ARABIC_MONTHS[month - 1]} ${year}`;
}
