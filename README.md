# موقع أنوار بيشة — خدمات التنظيف في بيشة

موقع ثابت عربي (RTL) لشركة **أنوار بيشة** لخدمات التنظيف في بيشة وجميع مراكزها وما حولها. الموقع مبني بـ [Astro](https://astro.build) (مخرج ثابت) ومصمم للموبايل أولاً: 18 صفحة قابلة للفهرسة (الرئيسية + 14 صفحة خدمة + من نحن + تواصل + سياسة الخصوصية) مع صفحة 404، خريطة موقع، `robots.txt`، وتحويلات 301 لكل الروابط القديمة.

- **صفر JavaScript** في البناء الافتراضي (لا سكربتات إلا JSON-LD للـ Schema، ولا تحليلات إلا إذا فعّلت GA4 صراحة).
- خط **Readex Pro** محلي عبر Fontsource — بدون Google Fonts.
- المحتوى ملفات Markdown في `src/content/`، والـ Schema (LocalBusiness / Service / FAQPage / BreadcrumbList / WebSite) تُولّد من النصوص الظاهرة فقط.
- الاختبارات تفحص الـ HTML المبني فعلياً في `dist/` (روابط، محتوى، Schema، تحويلات، وسائط، تدقيق SEO شامل).
- الاستضافة مجاناً على Cloudflare Pages.

المصادر الأساسية: `PRODUCT.md` (الحقائق المؤكدة عن الشركة)، `docs/superpowers/specs/` (المواصفة)، `docs/seo/` (خطة الكلمات، الروابط الداخلية، القياس، والـ briefs).

## المتطلبات

- Node.js **≥ 22.23.4** (Astro 7.5.2)
- npm

## التشغيل المحلي

```bash
npm install
npm run dev
```

لتشغيل معاينة محلية تُظهر أماكن الصور الناقصة (placeholders) قبل وصول الصور الحقيقية من صاحب الشركة:

```bash
PUBLIC_PREVIEW=true npm run dev
```

على Windows PowerShell استخدم:

```powershell
$env:PUBLIC_PREVIEW = "true"; npm run dev
```

> وضع المعاينة للتطوير فقط. في بناء الإنتاج تُخفى الصور الناقصة، و`npm run launch-check` يفشل عمداً لحين توفر اللوجو والصور الحقيقية وسطور `PROVENANCE.md`.

## البناء والاختبار

```bash
npm run verify
```

`verify` يشغّل `astro check` ثم `astro build` ثم `vitest run`، وهو نفس الأمر الذي يعمل في CI. يجب أن ينجح بالكامل قبل كل commit.

| الأمر | الوظيفة |
| --- | --- |
| `npm run dev` | سيرفر تطوير Astro |
| `npm run build` | فحص الأنواع + بناء `dist/` (ويولّد `public/_redirects` تلقائياً عبر `prebuild`) |
| `npm test` | اختبارات Vitest على `dist/` (يتطلب بناء سابق) |
| `npm run verify` | بناء + كل الاختبارات |
| `npm run redirects` | إعادة توليد `public/_redirects` من `docs/old-urls.md` |
| `npm run launch-check` | بوابة الإطلاق: اللوجو + صور الهيرو والخدمات + `docs/media/PROVENANCE.md` + منع الـ placeholders في `dist/` |
| `npm run preview` | معاينة بناء `dist/` محلياً |

`npm run launch-check` **يفشل حالياً بشكل متوقع** لأن الصور الحقيقية واللوجو لم تصل بعد؛ يطبع بالعربية كل ملف ناقص وسطر توثيق غير مكتمل.

## إضافة أو تعديل صفحة خدمة

1. اكتب/حدّث الـ brief في `docs/seo/briefs/` (مثال: `02-ac-cleaning.md`)، وحدّث `docs/seo/keyword-map.md` و`docs/seo/internal-links.md` إذا تغيّر الـ slug أو الروابط الداخلية.
2. أنشئ أو عدّل الملف في `src/content/services/<english-name>.md`. الحقول مطابقة لمخطط Zod في `src/content.config.ts`:

```yaml
---
title: "عنوان صفحة فريد 35–65 حرفاً"
h1: "عنوان H1 واحد للصفحة"
description: "وصف ميتا فريد 120–160 حرفاً"
keyword: "الكلمة المستهدفة"
slug: "اسم-عربى-للرابط" # يظهر في الرابط /<slug>/
order: 15
featured: false
summary: "ملخص مختصر يظهر في البطاقات"
answer: "إجابة مباشرة في أول 100 كلمة"
faqs:
  - q: "سؤال؟"
    a: "جواب."
related:
  - "slug-خدمة-أخرى"
image: { key: "صورة-وصفية-عربية.webp", alt: "وصف الصورة الحقيقية" } # اختياري، للصور الحقيقية فقط
updated: "2026-12-21"
---
محتوى Markdown: 700 كلمة على الأقل، 4 أسئلة FAQ على الأقل (5 للخدمات الخمس الأولى)،
وروابط سياقية لخدمتين على الأقل + الرئيسية + تواصل.
```

قواعد المحتوى (تفرضها الاختبارات في `tests/content.test.ts` و`tests/seo-audit.test.ts`):

- عربي فقط بفصحى حديثة مخففة بكلمات سعودية خفيفة — **ممنوع** أي صيغة مصرية.
- **ممنوع**: الضمان ومشتقاته، الأسعار أو أرقام الريالات (باستثناء أسعار البدء المعتمدة من المالك 2026-12-26 بصيغة «تبدأ من … ر.س» مع توضيح أن السعر النهائي بعد المعاينة/وصف المكان، وعبارة «السعر يختلف حسب الحالة — تواصل واتساب» للخدمات الثماني الأخرى)، المدد الزمنية المؤكدة، سنوات الخبرة، التقييمات/النجوم/آراء العملاء، السجل التجاري، عنوان الشارع، مواعيد العمل، أي إحصائية ملفقة، صور ستوك أو موديلز، أي placeholder مثل `[؟]`.
- استخدم `أنوار بيشة` و`0532406861` و`tel:+966532406861` و`https://wa.me/966532406861` ومنطقة الخدمة `بيشة وجميع مراكزها وما حولها`.
- العنوان والوصف فريدان لكل صفحة، `<h1>` واحد، وcanonical دائماً `https://anwarbesha.com/<slug>/` بشرطة نهاية.

الصفحات الثابتة (من نحن، تواصل، سياسة الخصوصية) في `src/content/pages/{about,contact,privacy}.md`، وصفحة 404 في `src/pages/404.astro` (noindex).

بعد أي تعديل شغّل `npm run verify`. أي معلومة جديدة من صاحب الشركة (أسعار، مدد، لوجو، صور، مراكز، عنوان، مواعيد) تُسجّل في `PRODUCT.md` أولاً ولا تُستخدم في الموقع قبل التأكيد.

## إضافة الصور الحقيقية

- الصور والفيديوهات **حقيقية فقط** من شغل الشركة — بدون ستوك أو أشخاص من الإنترنت. الصور بصيغة WebP وبأسماء عربية وصفية داخل `src/assets/uploads/`، والفيديوهات في `public/media/` مع poster داخل `src/assets/uploads/` وملف ترجمة نصية WebVTT في `public/media/` يُربط عبر `captions` في `workItems`.
- سجّل كل ملف مستخدم في `docs/media/PROVENANCE.md` بصف مكتمل (المصدر، نوع الشغل، الحي، التاريخ، إذن النشر، الأبعاد/الصيغة) — الصفوف المعلّمة `قيد الانتظار` لا تُقبل في بوابة الإطلاق.
- اربط الصورة بأحد الأماكن:
  - صورة خدمة: `image: { key, alt }` في frontmatter صفحة الخدمة.
  - صورة الهيرو: `homeHero` في `src/data/site-media.ts`.
  - شغل حقيقي في «من شغلنا»: `workItems` في `src/data/work.ts` (صور/فيديو).
  - اللوجو الرسمي: `src/assets/logo.svg` (أو png/webp/jpg) — يظهر تلقائياً في الهيدر.
- `MediaFrame` و`WorkGallery` يضيفان `alt` و`width`/`height` و`loading` (`eager` للهيرو، `lazy` لغيره) تلقائياً.
- ثم شغّل `npm run launch-check` — يجب أن يخرج بالكامل بدون أخطاء قبل النشر.

## Analytics (GA4) — اختياري

البناء الافتراضي لا يحتوي أي JavaScript تنفيذي ولا أي طلب خارجي. لتفعيل Google Analytics 4 مرّر متغير البيئة `PUBLIC_GA4_ID` وقت البناء (مثلاً `G-XXXXXXXXXX`):

```bash
PUBLIC_GA4_ID=G-XXXXXXXXXX npm run build
```

عندها فقط يرندر `src/components/Analytics.astro` (المربوط في `BaseLayout.astro`):

- سكربت `gtag.js` + تهيئة GA4 بالمعرّف المضبوط.
- سكربت صغير يستمع لنقرات العناصر `[data-cta]` ويرسل الحدثين `whatsapp_click` و`call_click` مع `cta_source` و`link_url`.

إذا كان المتغير غير موجود أو غير صالح (ليس بصيغة `G-…`) لا يُرندر أي شيء. تفاصيل القياس والـ KPIs في `docs/seo/measurement.md`.

## النشر

الموقع يُنشر على Cloudflare Pages (بناء مجاني من GitHub): أمر البناء `npm run build` ومجلد المخرج `dist` وNode ≥ 22، مع ملفي `public/_headers` و`public/_redirects`.

خطوات النشر الكاملة (إعداد المشروع على Cloudflare Pages، ربط الدومين `anwarbesha.com` وتجديده/نقل الـ nameservers، متغيرات البيئة، والتحقق بعد النشر بما فيه تحويلات 301) في [`docs/deploy/cloudflare.md`](docs/deploy/cloudflare.md).

قبل النشر تأكد من:

1. `npm run verify` ناجح بالكامل.
2. `npm run launch-check` ناجح (بعد وصول اللوجو والصور الحقيقية).
3. مراجعة نتائج Lighthouse mobile Baseline في `docs/seo/lighthouse-baseline.md`.

## هيكل المشروع

```text
public/                  robots.txt, llms.txt, favicon.svg, images/og-default.jpg, images/logo.png, _headers, _redirects
scripts/                 redirect-map.mjs, generate-redirects.mjs, launch-check.mjs
src/
  components/            Header, Footer, ActionBar, Hero, FaqList, MediaFrame, Analytics, ...
  content/services/      14 صفحة خدمة Markdown
  content/pages/         about.md, contact.md, privacy.md
  data/                  site-media.ts, work.ts (وسائط حقيقية فقط)
  layouts/BaseLayout.astro  SEO head, canonical, OG, JSON-LD, Analytics
  lib/                   site.ts (NAP), schema.ts, media.ts, links.ts
  pages/                 index.astro, [slug].astro, 404.astro, sitemap.xml.ts
  styles/global.css      توكنز الأزرق + Readex Pro + وصولية
tests/                   smoke, schema, seo-head, design, content, home,
                         redirects, technical, media, launch-check, media-fixture, seo-audit
docs/
  seo/                   keyword-map.md, internal-links.md, measurement.md, briefs/, lighthouse-baseline.md
  media/PROVENANCE.md    توثيق مصادر الصور والفيديوهات
  old-urls.md            الروابط القديمة (مصدر تحويلات 301)
  deploy/cloudflare.md   دليل النشر
```

## قواعد لا تتغير

- التفاصيل غير المؤكدة لا تُخترع: أي سعر أو ضمان أو مدة أو سنوات خبرة أو تقييم أو عنوان أو مواعيد تنتظر تأكيد صاحب الشركة في `PRODUCT.md`.
- أي صفحة جديدة أو تعديل محتوى لازم يمر عبر `npm run verify`.
- لا صور ستوك ولا placeholders في الإنتاج، ولا خطوط أو سكربتات خارجية إلا GA4 عند تفعيلها صراحة.
