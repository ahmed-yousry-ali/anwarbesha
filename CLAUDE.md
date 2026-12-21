# CLAUDE.md — قواعد مشروع موقع أنوار بيشة

اقرأ هذا الملف قبل أي تعديل، والتزم فيه مع `README.md` و`PRODUCT.md`.

## الهدف

موقع ثابت عربي RTL لـ **أنوار بيشة** (تنظيف في بيشة) مبني بـ Astro 7 ويعمل بدون JavaScript تنفيذي. الهدف: التصدّر في نتائج بحث Google لعبارات التنظيف في بيشة وتحويل الزائر إلى واتساب أو اتصال، مع الحفاظ على سرعة وأمانة المحتوى.

## المصادر الإلزامية

- `PRODUCT.md` — الحقائق المؤكدة عن الشركة (الاسم، الهاتف، منطقة الخدمة، ما هو ممنوع اختراعه).
- `docs/superpowers/specs/2026-11-29-anwarbesha-site-design.md` — المواصفة التصميمية.
- `docs/superpowers/plans/2026-12-21-anwarbesha-site-implementation.md` — خطة التنفيذ المثبتة.
- `docs/seo/keyword-map.md` — الكلمات المفتاحية والعناوين والـ H1 والروابط المثبتة لكل صفحة.
- `docs/seo/internal-links.md` — خريطة الروابط الداخلية.
- `docs/seo/briefs/` — الـ briefs المعتمدة لكل صفحة قبل الكتابة.
- `docs/media/PROVENANCE.md` — توثيق كل صورة وفيديو حقيقي.
- `docs/deploy/cloudflare.md` — دليل النشر على Cloudflare Pages.

أي معلومة جديدة من صاحب الشركة (أسعار، مدد، لوجو، صور، مراكز، عنوان، مواعيد، سنوات خبرة) تُسجّل في `PRODUCT.md` **أولاً**، وممنوع استخدامها في الموقع قبل تأكيدها.

## قواعد المحتوى (لا تكسرها)

- **عربي فقط، RTL، موبايل أولاً.** الأسلوب: فصحى حديثة مخففة بكلمات سعودية خفيفة (وش، كذا، زين، يبغى، الحين) — **ممنوع** أي صيغة مصرية.
- **ممنوع في أي نص أو Schema:**
  - كلمة ضمان أو مشتقاتها (`ضمان`، `مضمون`، `نضمن`) — لا توجد ضمانات معلنة.
  - أي سعر أو رقم ريال.
  - أي مدة زمنية مؤكدة.
  - سنوات خبرة.
  - تقييمات أو نجوم أو آراء عملاء.
  - سجل تجاري، عنوان شارع، مواعيد عمل.
  - إحصائيات أو قصص ملفّقة.
  - صور ستوك أو موديلز أو صور من الإنترنت.
  - أي علامة ناقصة (`[؟]`) أو placeholder يظهر للزوار.
  - صيغ AI المستهلكة: `علاوة على ذلك`، `وبالتالي`، `في عالمنا الحديث`، `أحدث التقنيات`، `أفضل شركة`.
- **الثوابت:** الاسم `أنوار بيشة`، الهاتف `0532406861`، رابط الاتصال `tel:+966532406861`، واتساب `https://wa.me/966532406861`، منطقة الخدمة `بيشة والمراكز التابعة لها`.
- **الشكل لكل صفحة:** 17 صفحة قابلة للفهرسة (الرئيسية + 14 خدمة + من نحن + تواصل) + 404 بـ `noindex`.
  - صفحة الخدمة: **700 كلمة على الأقل**، **4 أسئلة FAQ على الأقل** (الخدمات الخمس الأولى: 5 أسئلة على الأقل)، إجابة مباشرة في أول 100 كلمة، روابط سياقية لخدمتين على الأقل + الرئيسية + التواصل.
  - الرئيسية ≥ 500 كلمة، من نحن ≥ 400، تواصل ≥ 200.
- **SEO:** عنوان فريد 35–65 حرفاً، وصف ميتا فريد 120–160 حرفاً، `<h1>` واحد، canonical دائماً `https://anwarbesha.com/<slug>/` بشرطة نهاية، JSON-LD من المحتوى الظاهر فقط.
- **Schema:** يُولّد من `src/lib/schema.ts` فقط، ومن الأنواع المسموحة فقط: `LocalBusiness` (بـ `@id: https://anwarbesha.com/#business` وبدون `address`/`openingHours`/`aggregateRating`/`review`/`priceRange`)، `Service`، `FAQPage`، `BreadcrumbList`، `WebSite`.
- **الوصولية والأداء:** WCAG 2.2 AA، تباين ≥ 4.5:1، skip link، `alt` لكل صورة، أهداف لمس ≥ 44px، حد أقصى 3 نجوم `✦` في الشاشة، صفر JS إلا للضرورة، لا Google Fonts (Readex Pro محلي عبر Fontsource)، صور WebP عربية مع `width`/`height`/`loading`/`alt`، و`lazy` لغير صورة الهيرو. أهداف Lighthouse mobile: Performance ≥ 90، Accessibility ≥ 95، Best Practices ≥ 95، SEO = 100.

## إضافة أو تعديل صفحة خدمة

1. **Brief أولاً:** اكتب/حدّث الـ brief في `docs/seo/briefs/` حسب `docs/seo/keyword-map.md` (النية، الكيانات، هيكل H2/H3، الأسئلة، الروابط الداخلية) — الأوامر في `.claude/commands/seo-brief.md`. حدّث `keyword-map.md` و`internal-links.md` لو تغيّر الـ slug أو الروابط.
2. **Markdown:** أنشئ/عدّل `src/content/services/<english-name>.md` حسب مخطط Zod في `src/content.config.ts` والحقول الموضحة في `README.md`. أي صورة حقيقية تُسجّل أولاً في `docs/media/PROVENANCE.md`.
3. **تحقق:** شغّل `npm run verify` حتى ينجح بالكامل (بناء + كل اختبارات Vitest على `dist/`). بعد أي تعديل SEO أو محتوى **لازم** `npm run verify` قبل الـ commit.

الصفحات الثابتة في `src/content/pages/{about,contact}.md`، الرئيسية في `src/pages/index.astro`، و404 في `src/pages/404.astro`.

## قواعد SEO

- أي تعديل SEO (عنوان، وصف، canonical، Schema، روابط داخلية، صور، خطوط، سكربتات) **يتبعه دائماً `npm run verify`**، وممنوع الاعتماد على فحص بصري فقط.
- لا تُضف JSON-LD يدوياً في القوالب؛ عدّل `src/lib/schema.ts` واختبارات Schema.
- الروابط الداخلية نسبية وتنتهي بـ `/`، ونص الرابط وصفي طبيعي (ممنوع «اضغط هنا» أو «اقرأ المزيد» كرابط وحيد).
- لا تُنشئ صفحة جديدة تنافس صفحة موجودة على نفس الكلمة/النية؛ حسّن الصفحة القائمة.
- التحويلات القديمة تُولّد من `docs/old-urls.md` عبر `npm run redirects` (أو تلقائياً في `prebuild`)؛ لا تعدّل `public/_redirects` يدوياً.
- الأوامر الجاهزة: `.claude/commands/seo-audit.md`، `seo-brief.md`، `seo-schema.md`، `seo-links.md`، `seo-perf.md`.

## أوامر التشغيل

| الأمر | الوظيفة |
| --- | --- |
| `npm install` | تثبيت الاعتماديات (Node ≥ 22.23.4) |
| `npm run dev` | سيرفر تطوير Astro |
| `npm run build` | `astro check` + بناء `dist/` + توليد `public/_redirects` |
| `npm test` | Vitest على `dist/` المبني |
| `npm run verify` | بناء + كل الاختبارات — **إلزامي قبل كل commit** |
| `npm run redirects` | إعادة توليد `public/_redirects` من `docs/old-urls.md` |
| `npm run launch-check` | بوابة الإطلاق (لوجو + صور حقيقية + `PROVENANCE.md` + منع placeholders) — يفشل عمداً لحين وصول الأصول الحقيقية |
| `npm run preview` | معاينة `dist/` محلياً |

للمعاينة التطويرية مع إظهار أماكن الصور الناقصة: `PUBLIC_PREVIEW=true npm run dev` (لا تستخدمها في الإنتاج).

## النشر والأمان

- الاستضافة Cloudflare Pages من GitHub (`npm run build` → `dist`)، ودليل الخطوات الكامل في `docs/deploy/cloudflare.md`.
- **ممنوع** ربط الدومين النهائي قبل نجاح `npm run verify` و`npm run launch-check`.
- ممنوع حفظ أي أسرار أو مفاتيح أو كلمات مرور أو رموز API في المستودع؛ متغيرات البيئة (مثل `PUBLIC_GA4_ID`) تُضبط في إعدادات المنصة فقط.
- CI: `.github/workflows/verify.yml` يشغّل `npm ci` ثم `npm run verify` على كل push وpull request.

## قواعد لا تتغير

- لا تخترع معلومة غير مؤكدة؛ حوّل سؤال السعر أو المدة أو الضمان إلى واتساب/اتصال.
- كل Task أو تعديل يخلص بـ commit صغير بعد نجاح `npm run verify`.
- أي تعديل SEO أو محتوى بدون `npm run verify` ناجح لا يُعتبر مكتملاً.
