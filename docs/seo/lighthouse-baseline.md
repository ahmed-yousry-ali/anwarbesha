# Lighthouse mobile baseline — أنوار بيشة

**تاريخ القياس:** 2026-12-21 (UTC)  
**الأداة:** Lighthouse 13.9.1 — `--form-factor=mobile` — الفئات: performance, accessibility, best-practices, seo  
**البناء المقاس:** `npm run build` (18 صفحة، صفر JavaScript تنفيذي) ثم `npm run preview -- --host 127.0.0.1 --port 4321`  
**المتصفح:** chrome-headless-shell 159.0.8154.112 (Windows) — راجع ملاحظة البيئة أدناه  
**الأجهزة/الشبكة:** محاكاة Lighthouse الافتراضية للموبايل (Slow 4G + CPU 4×) على `http://127.0.0.1:4321`

## النتائج

| الصفحة | Performance | Accessibility | Best Practices | SEO | الهدف |
| --- | --- | --- | --- | --- | --- |
| `/` (الرئيسية) | **100** | **100** | **100** | **100** | ≥90 / ≥95 / ≥95 / 100 ✅ |
| `/تنظيف-مكيفات-ببيشة/` | **99** | **100** | **100** | **100** | ≥90 / ≥95 / ≥95 / 100 ✅ |

كل الفئات فوق الهدف في الصفحتين.

### مقاييس الأداء (mobile)

| المقياس | الرئيسية | تنظيف مكيفات ببيشة |
| --- | --- | --- |
| First Contentful Paint (FCP) | 0.8 s | 0.8 s |
| Largest Contentful Paint (LCP) | 0.8 s | 0.8 s |
| Total Blocking Time (TBT) | 20 ms | 20 ms |
| Cumulative Layout Shift (CLS) | 0 | 0.073 |
| Speed Index | 0.8 s | 0.8 s |
| Time to Interactive (TTI) | 0.9 s | 0.9 s |
| إجمالي حجم التحميل | 62 KiB | 64 KiB |
| عدد الطلبات | 4 | 4 |
| طلبات خارجية | 0 | 0 |

الطلبات الأربعة هي: مستند HTML، ملف CSS واحد (`/_astro/BaseLayout.*.css` بحجم ~3.4 KiB)، وخطا Readex Pro (عربي + لاتيني) من نفس الأصل. لا يوجد أي JavaScript تنفيذي، ولا صور بعد (الصور الحقيقية لم تصل)، ولا أي طلب لطرف ثالث.

### تفاصيل الفحوصات

- **Accessibility = 100** في الصفحتين (تباين الألوان، skip link، أسماء الروابط، ترتيب العناوين، target size، `lang`/`dir`).
- **SEO = 100** في الصفحتين (title، meta description، canonical، robots، structured data، crawlable anchors، link text).
- **Best Practices = 100** في الصفحتين (HTTPS نسبياً على localhost، لا أخطاء console، أبعاد الصور، إلخ).
- **ملاحظات غير حاجزة (تحسينات مستقبلية):**
  - `/تنظيف-مكيفات-ببيشة/`: CLS = 0.073 سببه تبديل الخط عند تحميل Readex Pro (`font-display: swap` من Fontsource) — لا يؤثر على الهدف (Performance 99)؛ يمكن لاحقاً preload لخط العنوان العربي لتقليل الإزاحة.
  - تقرير Lighthouse يظهر ملاحظتين إرشاديتين (insights) لا تخفضان الدرجة: `render-blocking-insight` (CSS صغير 3.4 KiB) و`network-dependency-tree-insight` (سلسلة HTML → CSS → خط) — طبيعي لموقع ثابت بخط محلي وبدون JS.

## أوامر إعادة القياس

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
# في طرفية ثانية:
npx lighthouse "http://127.0.0.1:4321/" --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --output=json --output-path=lighthouse-home.json --chrome-flags="--headless=new"
npx lighthouse "http://127.0.0.1:4321/تنظيف-مكيفات-ببيشة/" --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --output=json --output-path=lighthouse-ac.json --chrome-flags="--headless=new"
```

ملفات `lighthouse-*.json` كبيرة ومؤقتة: لا تُرفع للمستودع (مضافة إلى `.gitignore`)؛ سجّل الملخص هنا فقط.

## ملاحظة بيئة القياس (مهمة)

عند تشغيل Lighthouse أول مرة بمتصفح Chrome المثبت على الجهاز (`C:\Program Files\Google\Chrome\Application\chrome.exe`، الإصدار 157.0.8103.79) ظهرت النتيجة:

| الصفحة | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| `/` | 98 | 100 | **81** | 100 |
| `/تنظيف-مكيفات-ببيشة/` | 97 | 100 | **81** | 100 |

سبب انخفاض Best Practices إلى 81 كان **حقن مضاد الفيروسات Kaspersky** (برنامج `avp` يعمل على الجهاز) لسكربت خارجي في صفحة Chrome أثناء التصفح: `http://gc.kes.v2.scr.kaspersky-labs.com/...` (3 طلبات غير آمنة + سكربت 114 KiB غير مصغّر). هذا ليس من كود الموقع:

- استجابة سيرفر المعاينة للـ HTML نظيفة تماماً (`Invoke-WebRequest` لا يحتوي أي إشارة إلى kaspersky)، والـ HTML المبني نفسه لا يحتوي إلا 4 طلبات محلية.
- إعادة القياس بنفس Lighthouse والبناء نفسه لكن بمتصفح `chrome-headless-shell` النظيف (بدون إضافات/حقن) أعطت النتائج المذكورة أعلاه في الأعلى: **100/100/100/100** و**99/100/100/100**، مع **0 طلبات خارجية**.
- في بيئة نظيفة (أو بعد النشر على Cloudflare Pages) يُتوقع نفس نتيجة القياس النظيف؛ إن ظهرت نتائج Best Practices منخفضة على جهاز فيه Kaspersky فهذا مصدرها.

**الخلاصة:** لا توجد مشكلة أداء أو وصول في الموقع تستدعي تعديلاً؛ كل الأهداف محققة. أعلى أولوية متبقية هي إضافة الصور الحقيقية واللوجو (تغيّر الأرقام عندها، فأعد القياس بعد إضافتها عبر `npm run launch-check`).
