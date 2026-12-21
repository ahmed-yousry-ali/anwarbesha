/**
 * Pure redirect rules for the old WordPress URLs.
 * Source of truth for the inventory is docs/old-urls.md.
 * First matching rule wins; an unmatched slug throws (no silent fallback).
 */

export const NEW_SERVICE_SLUGS = [
  'تنظيف-مكيفات-ببيشة',
  'تنظيف-كنب-ببيشة',
  'مكافحة-حشرات-ببيشة',
  'تنظيف-مجالس-ببيشة',
  'تنظيف-منازل-ببيشة',
  'تنظيف-سجاد-ببيشة',
  'تنظيف-خزانات-ببيشة',
  'تسليك-مجاري-ببيشة',
  'جلي-رخام-ببيشة',
  'تنظيف-مطابخ-ببيشة',
  'تنظيف-بعد-البناء-ببيشة',
  'تنظيف-ستائر-ومراتب-ببيشة',
  'تنظيف-واجهات-ببيشة',
  'تنظيف-المنشآت-ببيشة',
];

export const NEW_PAGE_SLUGS = ['من-نحن', 'تواصل'];

/** All slugs that are live pages on the new site (old URLs equal to these are not redirected). */
export const NEW_SLUGS = [...NEW_SERVICE_SLUGS, ...NEW_PAGE_SLUGS];

/** Rule 0: explicit map for the Latin (ASCII) old slugs. */
const ASCII_MAP = {
  'rsh-mbiddt-bisha-2026': '/مكافحة-حشرات-ببيشة/',
  'tnzif-mtabkh-tjaryya-2026': '/تنظيف-مطابخ-ببيشة/',
  'tnzif-mjalss-bisha-2026': '/تنظيف-مجالس-ببيشة/',
  'tnzif-khznat-qlwya-2026': '/تنظيف-خزانات-ببيشة/',
  'tlmy3-rkhm-bisha-2026': '/جلي-رخام-ببيشة/',
  'mkafha-srasir-bisha-2026': '/مكافحة-حشرات-ببيشة/',
  'tnzif-wajhat-mbani-2026': '/تنظيف-واجهات-ببيشة/',
  'tnzif-sjad-bisha-2026': '/تنظيف-سجاد-ببيشة/',
  'mkafha-nml-bisha-2026': '/مكافحة-حشرات-ببيشة/',
};

/** Rules 1-15, applied in order (first match wins). */
const RULES = [
  [/مكيف/, '/تنظيف-مكيفات-ببيشة/'],
  [/كنب/, '/تنظيف-كنب-ببيشة/'],
  [/مجالس/, '/تنظيف-مجالس-ببيشة/'],
  [/(حشرات|البق|الفئران|القوارض|النمل|الصراصير|العته|العتة)/, '/مكافحة-حشرات-ببيشة/'],
  [/خزانات/, '/تنظيف-خزانات-ببيشة/'],
  [/(تسليك|المجاري|مجاري)/, '/تسليك-مجاري-ببيشة/'],
  [/(رخام|باركيه|سيراميك|أرضيات|الخشب)/, '/جلي-رخام-ببيشة/'],
  [/(مطابخ|دهون|شفاطات|مداخن|بوتاجاز|ثلاجة|الأجهزة-الكهربائية)/, '/تنظيف-مطابخ-ببيشة/'],
  [/(ما-بعد-البناء|بعد-البناء|بعد-التسليم|المباني-الجديدة|القصور-والمباني)/, '/تنظيف-بعد-البناء-ببيشة/'],
  [/(ستائر|مراتب|الفرش|الثريات|النجف)/, '/تنظيف-ستائر-ومراتب-ببيشة/'],
  [/(سجاد|موكيت)/, '/تنظيف-سجاد-ببيشة/'],
  [/(واجهات|الزجاج|الحوائط|الأسقف|الشرفات)/, '/تنظيف-واجهات-ببيشة/'],
  [
    /(شركات|المصانع|مصانع|مستودعات|المستشفيات|مستشفيات|الفنادق|فنادق|المطاعم|مطاعم|المساجد|مساجد|المصليات|مصليات|المدارس|مدارس|المكاتب|مكاتب|صالات-الأفراح|تعقيم-المدارس|المنشآت)/,
    '/تنظيف-المنشآت-ببيشة/',
  ],
  [
    /(عزل|بالرياض|برياض|مواضيع-مهمة|السيارات|شركة-تنظيف-بيشه|شركة-تنظيف-ببيشة|تنظيف-في-بيشة)/,
    '/',
  ],
  [
    /(منازل|فلل|شقق|قصور|استراحات|خيام|بيوت|المنزل|رمضان|الانتقال|المهجورة|بالبخار|تعقيم|الحدائق|المسابح|الحمامات|غرف-الأطفال|الكلس|الأثاث)/,
    '/تنظيف-منازل-ببيشة/',
  ],
];

export const SPECIAL_RULES = [
  '/category/* / 301',
  '/tag/* / 301',
  '/author/* / 301',
  '/page/* / 301',
  '/feed/ / 301',
  '/comments/feed/ / 301',
  '/sitemap_index.xml /sitemap.xml 301',
  '/post-sitemap.xml /sitemap.xml 301',
  '/page-sitemap.xml /sitemap.xml 301',
  '/category-sitemap.xml /sitemap.xml 301',
  '/author-sitemap.xml /sitemap.xml 301',
];

/**
 * Maps an old slug (bare, or with slashes) to its new path, ending with "/".
 * Throws when no rule matches so the generator fails loudly.
 */
export function mapOldSlug(slug) {
  const clean = String(slug ?? '').replace(/^\/+|\/+$/g, '').trim();
  if (Object.prototype.hasOwnProperty.call(ASCII_MAP, clean)) {
    return ASCII_MAP[clean];
  }
  for (const [pattern, target] of RULES) {
    if (pattern.test(clean)) return target;
  }
  throw new Error(`No redirect rule matches old slug: ${clean}`);
}
