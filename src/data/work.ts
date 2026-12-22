export interface WorkItem {
  type: 'image' | 'video';
  /**
   * For images: file name in src/assets/uploads/ (e.g. صورة-تنظيف-مكيفات-بيشة.webp).
   * For videos: path relative to /media/ (e.g. videos/تنظيف-مكيف-سبليت-بيشة.mp4).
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
   * (e.g. captions/تنظيف-مكيف-سبليت-بيشة.vtt), stored under public/media/.
   */
  captions?: string;
}

/**
 * Real videos from Anwar Besha jobs, selected from the company's official
 * TikTok page (ggg1212134) after user downloaded the archive.
 * Files were trimmed, muted and compressed for the web; posters and Arabic
 * descriptive captions are stored alongside. See docs/media/PROVENANCE.md.
 */
export const workItems: WorkItem[] = [
  {
    type: 'video',
    key: 'videos/تنظيف-مكيف-سبليت-بيشة.mp4',
    alt: 'فني يغسل وحدة مكيف سبليت داخلية في بيشة',
    caption: 'غسيل وحدة مكيف سبليت داخلية',
    neighbourhood: 'بيشة',
    date: '2025-01-04',
    poster: {
      key: 'بوستر-تنظيف-مكيف-سبليت-بيشة.webp',
      alt: 'لقطة من غسيل وحدة مكيف سبليت داخلية في بيشة',
    },
    captions: 'captions/تنظيف-مكيف-سبليت-بيشة.vtt',
  },
  {
    type: 'video',
    key: 'videos/غسيل-كنب-بشفط-البقع-بيشة.mp4',
    alt: 'تنظيف بقعة على كنب رمادي بفوطة وشفط في بيشة',
    caption: 'إزالة بقع الكنب بالشفط والتنظيف',
    neighbourhood: 'بيشة',
    date: '2024-11-15',
    poster: {
      key: 'بوستر-غسيل-كنب-بيشة.webp',
      alt: 'لقطة من تنظيف كنب رمادي بفوطة وشفط في بيشة',
    },
    captions: 'captions/غسيل-كنب-بشفط-البقع-بيشة.vtt',
  },
  {
    type: 'video',
    key: 'videos/غسيل-مجالس-وسجاد-بيشة.mp4',
    alt: 'ماكينة تنظيف تعمل على سجاد مجالس مزخرف بالرغوة في بيشة',
    caption: 'غسيل سجاد ومجالس بماكينة الرغوة',
    neighbourhood: 'بيشة',
    date: '2025-01-25',
    poster: {
      key: 'بوستر-غسيل-مجالس-بيشة.webp',
      alt: 'لقطة من غسيل سجاد مجالس مزخرف بالرغوة في بيشة',
    },
    captions: 'captions/غسيل-مجالس-وسجاد-بيشة.vtt',
  },
  {
    type: 'video',
    key: 'videos/تنظيف-درج-ومنازل-بيشة.mp4',
    alt: 'عامل ينظف درج بيت في بيشة',
    caption: 'تنظيف درج ومداخل بيت',
    neighbourhood: 'بيشة',
    date: '2024-12-05',
    poster: {
      key: 'بوستر-تنظيف-درج-منزل-بيشة.webp',
      alt: 'لقطة من تنظيف درج بيت في بيشة',
    },
    captions: 'captions/تنظيف-درج-ومنازل-بيشة.vtt',
  },
  {
    type: 'video',
    key: 'videos/تنظيف-وتلميع-أرضيات-بيشة.mp4',
    alt: 'ماكينة تنظيف تعمل على أرضية غرفة معيشة في بيشة',
    caption: 'تنظيف وتلميع أرضيات المنازل',
    neighbourhood: 'بيشة',
    date: '2025-06-16',
    poster: {
      key: 'بوستر-تنظيف-أرضيات-بيشة.webp',
      alt: 'لقطة من تنظيف وتلميع أرضية غرفة معيشة في بيشة',
    },
    captions: 'captions/تنظيف-وتلميع-أرضيات-بيشة.vtt',
  },
  {
    type: 'video',
    key: 'videos/تنظيف-مغاسل-وحمامات-بيشة.mp4',
    alt: 'تنظيف مغسلة في بيت ببيشة باستخدام الرغوة',
    caption: 'تنظيف مغاسل الحمامات بالرغوة',
    neighbourhood: 'بيشة',
    date: '2024-12-31',
    poster: {
      key: 'بوستر-تنظيف-حمامات-بيشة.webp',
      alt: 'لقطة من تنظيف مغسلة الحمام بالرغوة في بيشة',
    },
    captions: 'captions/تنظيف-مغاسل-وحمامات-بيشة.vtt',
  },
  {
    type: 'video',
    key: 'videos/تنظيف-مغاسل-مزدوجة-بيشة.mp4',
    alt: 'تنظيف مغاسل مزدوجة بالرغوة في بيت ببيشة',
    caption: 'تنظيف مغاسل مزدوجة بالرغوة',
    neighbourhood: 'بيشة',
    date: '2025-09-27',
    poster: {
      key: 'بوستر-تنظيف-مغاسل-مزدوجة-بيشة.webp',
      alt: 'لقطة من تنظيف مغاسل مزدوجة بالرغوة في بيشة',
    },
    captions: 'captions/تنظيف-مغاسل-مزدوجة-بيشة.vtt',
  },
  {
    type: 'video',
    key: 'videos/فريق-تنظيف-فلل-بيشة.mp4',
    alt: 'عاملان من فريق أنوار بيشة ينظفان أرضية رخام في فيلا ببيشة',
    caption: 'فريق أنوار بيشة ينظف أرضية فيلا',
    neighbourhood: 'بيشة',
    date: '2024-08-01',
    poster: {
      key: 'بوستر-فريق-تنظيف-فلل-بيشة.webp',
      alt: 'لقطة من فريق أنوار بيشة أثناء تنظيف أرضية فيلا في بيشة',
    },
    captions: 'captions/فريق-تنظيف-فلل-بيشة.vtt',
  },
];
