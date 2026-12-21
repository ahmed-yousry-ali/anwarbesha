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
