---
site: anwarbesha
playbook_version: "standalone"
status: live
current_phase: 8
completed: [7]
blockers: []
pending_action: "الدفعة التقنية الأولى جاهزة محلياً (logo ImageObject + _headers: HSTS/XFO DENY/noindex لنسخ pages.dev + تنظيف prebuild) — بانتظار أمر «انشر»؛ ثم ما زال مطلوباً GBP موثق + صور إضافية"
live_url: "https://anwarbesha.com"
last_updated: "2026-12-26"
---

## سجل القرارات

- 2026-12-24: المالك أكّد أن «أنوار بيشة» شركة حقيقية (أهل الزوجة أصحابها) وأن الفريق حقيقي → وضع الشريك الحقيقي مفعّل لهذا الموقع (مسموح ذكر الفريق/الشركة وفق الحقائق المؤكدة فقط في PRODUCT.md — ممنوع اختراع حقائق جديدة).
- 2026-12-24: بيانات ترتيب من المالك (لقطة أداة تتبع — غير مُتحقق خارجياً): «شركة تنظيف ببيشة» مركز 1 (فوليوم 260، ترافيك تقديري 73)؛ «شركة تنظيف في بيشة» مركز 1 (30/8)؛ «شركة تنظيف في بيشه» مركز 1 (140/39)؛ «شركة تنظيف بيشه» مركز 2 (90/14)؛ «تنظيف في بيشة» مركز 4 — متوسط 1.8، ترافيك تقديري 134. أولوية أولى: الحفاظ على هذه الترتيبات وعدم كسر الصفحات الرابحة (أي تغيير Titles/H1/URLs للصفحات الرابحة بحذر وبعد موافقة المدير).
- 2026-12-24: ممنوع push بدون أمر «انشر» من المالك عبر المدير.
- 2026-12-24: حقائق مؤكدة من المالك (partner-facts-1-anwarbesha): لا اسم قانوني ولا سجل تجاري حالياً؛ المواعيد بالاتفاق مع صاحب العمل والهاتف/الواتساب متاح طول اليوم (بدون openingHoursSpecification في Schema)؛ نطاق الخدمة «بيشة وجميع مراكزها وما حولها»؛ الأسعار حسب التقييم/المعاينة بدون أرقام ثابتة؛ سنوات الخبرة أكثر من 8 سنوات؛ لا يوجد ضمان؛ الهاتف/الواتساب 0532406861 مؤكد؛ لا يوجد GBP موثق؛ لا توجد صور لمكافحة الحشرات (الصفحة تبقى بدون صورة). سُجلت في PRODUCT.md وطُبقت في المحتوى/Schema مع الحفاظ على Title/H1/URL الرئيسية.
- 2026-12-25: GA4 مربوط (ga4-1-anwarbesha): Measurement ID `G-XQ19HF0EP0` مضبوط كمتغير `PUBLIC_GA4_ID` في Cloudflare Pages Production فقط — غير مكتوب في كود/مستودع الموقع. البناء المحلي مع المتغير يؤكد تحميل `gtag.js` و`gtag('config', 'G-XQ19HF0EP0')` وأحداث `whatsapp_click`/`call_click` على 18 صفحة؛ البناء الافتراضي بدون المتغير يبقى صفر JS و145/145 اختبار ناجح. لا يظهر على الحي إلا بعد نشر بأمر «انشر». لم يُعدّل أي كود.
- 2026-12-26: **تصحيح حالة + الدفعة التقنية الأولى (محلية، بدون push):** GA4 (`G-XQ19HF0EP0`) **منشور فعلاً على الحي بتاريخ 2026-12-25** (التحقق في `research/deploy-2026-12-25.md`) وGSC موثق — الجملة السابقة «يحتاج انشر ليظهر» متقادمة. الدفعة: في `src/lib/schema.ts` أصبح `logo` كائن `ImageObject` على `https://anwarbesha.com/images/logo.png` (يرجع 200). **قرار 2026-12-26 (حاجز QA):** أُزيل `priceRange` نهائياً من LocalBusiness schema (بعد أن كان `SAR 50+` مؤقتاً) لأنه يخالف PRODUCT.md («never state a price or riyal amount») ولا يوجد سعر معتمد في المحتوى؛ وأُعيدت حراسات الاختبارات (`tests/schema.test.ts`، `tests/seo-audit.test.ts`، `tests/seo-head.test.ts`) التي تمنع `priceRange`/أي سعر غير مدعوم — يُعاد إضافته فقط بعد تحديث PRODUCT.md واعتماد الأسعار في المحتوى لاحقاً. `public/_headers`: HSTS + `X-Frame-Options: DENY` + `X-Robots-Tag: noindex` لنسخ `pages.dev` (مع الإبقاء على nosniff/Referrer-Policy/Permissions-Policy وقواعد الكاش)؛ `scripts/generate-redirects.mjs` لم يعد يعيد كتابة `public/_redirects` إذا كان المحتوى مطابقاً (إصلاح تلويث prebuild للشجرة). تحقق: `npm run verify` → build 18 صفحة + astro check 0 errors + tests 145/145 و`dist` لا يحتوي `priceRange`. commit محلي — **جاهز بانتظار «انشر»**؛ لا تعديل على `src/content/**`.
