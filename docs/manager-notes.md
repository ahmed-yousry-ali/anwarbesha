# ملاحظات الإدارة — anwarbesha

> قناة التواصل الوحيدة بين المدير والعامل.
> المدير يضيف أقسام «تعليمات الإدارة — YYYY-MM-DD» وفيها بنود `- [ ]`.
> العامل يضيف تحت كل قسم «ردود العامل» سطراً مؤرخاً لكل بند تم تنفيذه مع الدليل (ملف/commit)، وأي بند متعذر يسجله blocker.

## تعليمات الإدارة

### 2026-12-24 — تأسيس وضع المدير (onboard-anwarbesha-1)
- [x] تأسيس ملفات Manager Mode: `AGENTS.md` و `state.md` و `docs/manager-notes.md` — بدون تعديل محتوى/كود الموقع، وبدون push.

#### ردود العامل
- 2026-12-24: تم إنشاء ملفات التأسيس الثلاثة والالتزام بها في commit محلي واحد (مهمة onboard-anwarbesha-1). الوضع الحالي: بانتظار بيانات الشريك + GBP + GSC، ولا تعديل محتوى قبل قرار المدير.

## ردود العامل

### 2026-12-26 — content-wave1-anwarbesha (تطبيق الموجة الأولى للمحتوى)
- 2026-12-26: حُدّث `PRODUCT.md` بقرار أسعار المالك 2026-12-26 أولاً، ثم طُبقت نصوص الحزمة حرفياً على 14 صفحة خدمة (`ac-cleaning`، `home-cleaning`، `sofa-cleaning`، `majlis-cleaning`، `carpet-cleaning`، `water-tanks` بالأسعار والأسئلة وأقسام السعر؛ والثماني الأخرى بقسم «السعر يختلف حسب الحالة — تواصل واتساب» وتصحيحات الادعاءات) و`index.astro` و`AboutPanel.astro` و`about.md` و`contact.md`. أُضيف قسم «أسعار تبدأ من» وشارات الكروت، وصفحة `/سياسة-الخصوصية/` + رابط الفوتر + `public/llms.txt` + `docs/seo/internal-links.md` + `docs/seo/measurement.md`، ورسائل/أزرار واتساب لكل صفحة عبر `src/data/cta.ts` دون كسر `data-cta`. أُعيد `priceRange: "SAR 50+"` إلى LocalBusiness مع تحديث حراسات `tests/schema.test.ts` و`tests/seo-audit.test.ts` و`tests/seo-head.test.ts` واختبارات المحتوى/الروابط/العدادات. لم تتغير Title/H1/URL للرابحة، ولا `src/content/**` خارج المطلوب. التحقق: `npm run verify` ✅ و`npm run launch-check` ✅ — بدون commit/push (بانتظار مراجعة المدير).

### 2026-12-24 — partner-facts-1-anwarbesha (حقائق المالك المؤكدة)
- 2026-12-24: سُجلت الحقائق المؤكدة من المالك في `PRODUCT.md` (قسم Confirmed Partner Facts) و`state.md`، وحُدّث المحتوى والبيانات وSchema: نطاق الخدمة «بيشة وجميع مراكزها وما حولها»، «أكثر من 8 سنوات خبرة»، المواعيد بالاتفاق مع صاحب العمل والهاتف/الواتساب متاح طول اليوم (بدون openingHoursSpecification)، الأسعار حسب المعاينة بدون أرقام، ولا ضمان/سجل تجاري/اسم قانوني/GBP. Title وH1 وURL الرئيسية لم تتغير. التحقق: `npm run verify` ✅ و`npm run launch-check` ✅ — commit محلي برسالة `content: apply confirmed partner facts to copy and schema`.

### 2026-12-25 — ga4-1-anwarbesha (ربط Google Analytics 4)
- 2026-12-25: راجعت `src/components/Analytics.astro` — يقرأ `PUBLIC_GA4_ID` وقت البناء، ويمرر `G-XQ19HF0EP0` لنمط الصيغة، ويحمّل `https://www.googletagmanager.com/gtag/js?id=G-XQ19HF0EP0` + `gtag('config', "G-XQ19HF0EP0")` + أحداث `whatsapp_click`/`call_click`؛ لا حاجة لتعديل كود.
- 2026-12-25: تجربة البناء مع `PUBLIC_GA4_ID=G-XQ19HF0EP0` ✅ — 18/18 صفحة HTML تحتوي الـ ID و`gtag.js` و`config` واسمي الحدثين (تم تسجيل `PUBLIC_GA4_ID` في بيئة البناء المحلية فقط ثم إزالتها). البناء الافتراضي بدون المتغير ✅ `npm run verify`: 145/145 اختبار ناجح وصفر JS.
- 2026-12-25: وُثّق الربط في `docs/seo/measurement.md` و`state.md` (الـ Measurement ID `G-XQ19HF0EP0` مضبوط كمتغير `PUBLIC_GA4_ID` في Cloudflare Pages Production فقط، وغير مخزّن في المستودع). لا يظهر على الحي إلا بعد نشر جديد بأمر المالك «انشر» — لم يُعمل push/deploy. commit محلي `docs: document GA4 activation and pending deploy`.

### 2026-12-28 — ctr-meta-anwarbesha (تحسين CTR من بيانات GSC)
- 2026-12-28: حُدّث وصف الميتا للرئيسية (`src/pages/index.astro:68`) ووصف صفحة `/تنظيف-منازل-ببيشة/` (`src/content/services/home-cleaning.md:4`) فقط، بناءً على GSC (28 يومًا حتى 2026-12-27): 472 ظهور / 4 نقرات؛ «شركة تنظيف ببيشة» 57 ظهور موضع 3.3 و«شركة تنظيف منازل ببيشة» 42 ظهور موضع 4.9 بصفر نقرات. لم تتغير Title/H1/URL. التحقق: `npm run verify` ✅ (167/167 اختبار) و`npm run launch-check` ✅ — commit محلي بانتظار «انشر».

### 2026-12-29 — ramadan-home-cleaning-plan
- مقال رمضان: تنظيف المنزل قبل رمضان في بيشة (`/blog/ramadan-home-cleaning-plan-bisha/`) أُضيف وتحديث عدادات اختبارات anwarbesha (21 صفحة مفهرسة + 404)؛ verify 168/168، launch-check OK.

### 2027-01-02 — anwarbesha-ac-article-2027-01-02 (مقال المكيف)
- 2027-01-02: أُنشئ المقال `/blog/when-ac-needs-deep-clean/` من `research/content-wave1-2026-12-26/briefs/brief-anwarbesha-02.md` (قراءة فقط، بدون تعديل البريف/المسودة) بنمط المقالات الحالي: Article/BreadcrumbList Schema، 5 أسئلة شائعة، روابط داخلية إلى `/تنظيف-مكيفات-ببيشة/` و`/` و`/تواصل/` وخدمات مرتبطة؛ حقائق PRODUCT.md فقط مع «تبدأ من 50 ر.س» للمكيفات. حُدّثت عدادات الاختبارات (22 صفحة قابلة للفهرسة + 404) و`state.md`. التحقق: `npm run verify` ✅ (169/169) و`npm run launch-check` ✅ — commit + push (تفويض النشر الدائم).
