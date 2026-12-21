export interface WorkItem {
  type: 'image' | 'video';
  /**
   * For images: file name in src/assets/uploads/ (e.g. صورة-تنظيف-كنب-بيشة.webp).
   * For videos: path relative to /media/ (e.g. videos/تنظيف-كنب-بيشة.mp4).
   */
  key: string;
  alt: string;
  caption: string;
  neighbourhood: string;
  date: string;
  /** Required for videos: poster image from src/assets/uploads/. */
  poster?: { key: string; alt: string };
  /**
   * Required for videos: WebVTT captions file path relative to /media/
   * (e.g. captions/تنظيف-كنب-بيشة.vtt), stored under public/media/.
   */
  captions?: string;
}

/**
 * Real photos/videos from Anwar Besha jobs only.
 * Empty for now: WorkSection renders nothing until real media is added.
 */
export const workItems: WorkItem[] = [];
