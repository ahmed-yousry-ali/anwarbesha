---
description: مراجعة الأداء وLighthouse (خطوط محلية، صور بأبعادها، lazy، صفر JS) قبل/بعد
argument-hint: [الصفحة أو التغيير المطلوب قياسه]
---

# SEO perf — الأداء وLighthouse mobile

النطاق: `$ARGUMENTS` (افتراضياً: الرئيسية `/` وصفحة `/تنظيف-مكيفات-ببيشة/`).

## المرجع

- الاختبارات الحارسة: `tests/seo-audit.test.ts` و`tests/design.test.ts` و`tests/technical.test.ts`.
- خط الأساس: `docs/seo/lighthouse-baseline.md` (النتائج الحالية: الرئيسية 100/100/100/100، المكيفات 99/100/100/100، 4 طلبات، 0 طلبات خارجية، 0 JS تنفيذي).
- الأهداف: Performance ≥ 90، Accessibility ≥ 95، Best Practices ≥ 95، SEO = 100.

## قواعد لا تُكسر

1. **لا خطوط خارجية:** ممنوع Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`)؛ Readex Pro يُحمّل محلياً عبر `@fontsource-variable/readex-pro` في `src/styles/global.css`. افحص الـ CSS المبني في `dist/_astro/*.css` أيضاً.
2. **الصور:** كل `<img>` له `width`/`height` موجبان و`alt` ومصدر محلي WebP في `dist/` (`MediaFrame` و`WorkGallery` يضيفانها تلقائياً)، و`loading="lazy"` لغير صورة الهيرو و`eager` للهيرو فقط، و`srcset`/`sizes` حيث تتوفر أحجام متعددة. لا صور ستوك ولا placeholders في الإنتاج.
3. **صفر JS غير ضروري:** البناء الافتراضي لا يحتوي أي سكربت تنفيذي (فقط JSON-LD). أي JS إضافي لازم يكون مبرراً وموثّقاً، وGA4 تعمل فقط عند ضبط `PUBLIC_GA4_ID` (اختياري) — لا تضف سكربتات طرف ثالث غيره.
4. **بلا حجب أو إزاحة:** CSS صغير وحرج، `font-display` من Fontsource، لا تحميل موارد خارجية، وأي صورة هيرو تُحدّد أبعادها لتفادي CLS.
5. **الحد الأدنى للوصول:** لا تكسر تباين ≥ 4.5:1، skip link، أهداف لمس ≥ 44px، أو ترتيب العناوين.

## خطوات القياس قبل/بعد

```bash
npm run verify
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

في طرفية ثانية (بعد أي تعديل يؤثر على الأداء أو الصور أو الخطوط):

```bash
npx lighthouse "http://127.0.0.1:4321/" --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --output=json --output-path=lighthouse-home.json --chrome-flags="--headless=new"
npx lighthouse "http://127.0.0.1:4321/تنظيف-مكيفات-ببيشة/" --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --output=json --output-path=lighthouse-ac.json --chrome-flags="--headless=new"
```

- سجّل «قبل» ثم طبّق التغيير ثم سجّل «بعد»، وحدّث جدول النتائج في `docs/seo/lighthouse-baseline.md` فقط عند وجود تغيير حقيقي.
- ملفات `lighthouse-*.json` لا تُرفع للمستودع (في `.gitignore`).
- ملاحظة بيئة: مضاد فيروسات مثل Kaspersky في Chrome العادي يحقن سكربتات تخفض Best Practices؛ استخدم `chrome-headless-shell` النظيف أو قارن عبر `dist/` المستضاف.
- عند إضافة الصور الحقيقية واللوجو: أعد `npm run launch-check` ثم القياس، وتوقّع زيادة حجم التحميل — حافظ على الأهداف.

## التقرير

قبل/بعد لكل فئة (Performance / Accessibility / Best Practices / SEO) مع أهم 3 مؤشرات (LCP، CLS، TBT) وأي طلب خارجي جديد (يجب أن يكون 0). اذكر الملفات المعدّلة ونتيجة `npm run verify`.
