export interface WorkItem {
  type: 'image' | 'video';
  key: string;
  alt: string;
  caption: string;
  neighbourhood: string;
  date: string;
}

/**
 * Real photos/videos from Anwar Besha jobs only.
 * Empty for now: WorkSection renders nothing until real media is added.
 */
export const workItems: WorkItem[] = [];
