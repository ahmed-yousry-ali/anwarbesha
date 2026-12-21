---
description: تدقيق SEO على HTML المبني فعلاً في dist/ وتشغيل npm run verify
---

# SEO audit — فحص الموقع المبني

افحص **`dist/**/*.html` المبني فعلاً** (وليس ملفات المصدر فقط) بعد التأكد أن البناء حديث. لو كان `dist/` قديماً أو غير موجود شغّل `npm run build` أولاً. النطاق: `$ARGUMENTS` (صفحة واحدة أو مجموعة، أو تركه فارغاً = كل الصفحات: 17 صفحة قابلة للفهرسة + 404).

## ما تفحصه لكل صفحة

1. **الوسوم الأساسية:** `<title>` (فريد 35–65 حرفاً)، `<meta name="description">` (فريد 120–160 حرفاً)، `<h1>` واحد، `lang="ar"` و`dir="rtl"`، `meta robots` (`index,follow` للصفحات القابلة للفهرسة و`noindex` لـ `404.html`).
2. **canonical وOG:** `link[rel="canonical"]` = `https://anwarbesha.com/<route>/` بشرطة نهاية، و`og:title`/`og:description`/`og:url`/`og:image` موجودة و`og:image` ملف موجود في `dist/`.
3. **الصور:** كل `<img>` فيه `alt` غير فارغ، `width` و`height` موجبان، `loading` (`eager` للهيرو فقط و`lazy` لغيره)، ومصدر محلي موجود في `dist/`. ممنوع صور ستوك أو placeholders.
4. **الروابط:** كل `href`/`src` داخلي ينتهي بـ `/` (للصفحات) ويشير لملف موجود في `dist/`؛ لا روابط مكسورة، ولا صفحات يتيمة (كل صفحة قابلة للوصول من `/`)، ونصوص الروابط طبيعية (ممنوع «اضغط هنا»).
5. **JSON-LD:** كل كتلة تُحلّل كـ JSON، `@context` = `https://schema.org`، الأنواع من المسموح فقط (`LocalBusiness`, `Service`, `FAQPage`, `BreadcrumbList`, `WebSite`)، `LocalBusiness` واحد بـ `@id` = `https://anwarbesha.com/#business`، وممنوع `aggregateRating`/`review`/`priceRange`/`openingHours`/`address`/`streetAddress`، وكل بيانات FAQ تطابق نصاً ظاهراً في الصفحة.
6. **الأداء والوصول:** لا `http://` ولا `localhost` ولا Google Fonts ولا مراجع `wp-content` في HTML/CSS، وخطوط محلية من Fontsource فقط، ولا سكربتات تنفيذية في البناء الافتراضي (إلا JSON-LD). skip link واحد يشير إلى `#main-content`.
7. **المحتوى:** الكلمات الممنوعة (ضمان ومشتقاته، أسعار/ريال، مدد مؤكدة، سنوات خبرة، تقييمات/نجوم، صيغ مصرية، Placeholders) غير موجودة، وصفحة الخدمة ≥ 700 كلمة و≥ 4 أسئلة FAQ وروابط سياقية كافية.

## التنفيذ

- شغّل `npm run verify` (بناء + كل اختبارات Vitest بما فيها `tests/seo-audit.test.ts` و`tests/schema.test.ts` و`tests/seo-head.test.ts`) واعرض النتيجة.
- لتشغيل سريع على بناء موجود: `npx vitest run tests/seo-audit.test.ts tests/schema.test.ts tests/seo-head.test.ts`.
- افتح ملفات `dist/` مباشرة عند الحاجة لفحص يدوي (مثال: `dist/index.html`، `dist/تنظيف-مكيفات-ببيشة/index.html`).

## صيغة التقرير

- جدول: الصفحة/الملف → المشكلة → الخطورة (حرج/عالي/متوسط/منخفض) → الإصلاح المقترح.
- لكل إصلاح اذكر **مسار الملف ورقم السطر** بدقة (مثال: `src/content/services/ac-cleaning.md:12` أو `src/lib/schema.ts:30` أو `src/layouts/BaseLayout.astro:44`).
- لا تعدّل شيئاً قبل عرض النتائج؛ بعد الموافقة طبّق الإصلاحات وأعد `npm run verify` حتى ينجح ثم commit صغير.
