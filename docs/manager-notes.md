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

### 2026-12-24 — partner-facts-1-anwarbesha (حقائق المالك المؤكدة)
- 2026-12-24: سُجلت الحقائق المؤكدة من المالك في `PRODUCT.md` (قسم Confirmed Partner Facts) و`state.md`، وحُدّث المحتوى والبيانات وSchema: نطاق الخدمة «بيشة وجميع مراكزها وما حولها»، «أكثر من 8 سنوات خبرة»، المواعيد بالاتفاق مع صاحب العمل والهاتف/الواتساب متاح طول اليوم (بدون openingHoursSpecification)، الأسعار حسب المعاينة بدون أرقام، ولا ضمان/سجل تجاري/اسم قانوني/GBP. Title وH1 وURL الرئيسية لم تتغير. التحقق: `npm run verify` ✅ و`npm run launch-check` ✅ — commit محلي برسالة `content: apply confirmed partner facts to copy and schema`.

### 2026-12-25 — ga4-1-anwarbesha (ربط Google Analytics 4)
- 2026-12-25: راجعت `src/components/Analytics.astro` — يقرأ `PUBLIC_GA4_ID` وقت البناء، ويمرر `G-XQ19HF0EP0` لنمط الصيغة، ويحمّل `https://www.googletagmanager.com/gtag/js?id=G-XQ19HF0EP0` + `gtag('config', "G-XQ19HF0EP0")` + أحداث `whatsapp_click`/`call_click`؛ لا حاجة لتعديل كود.
- 2026-12-25: تجربة البناء مع `PUBLIC_GA4_ID=G-XQ19HF0EP0` ✅ — 18/18 صفحة HTML تحتوي الـ ID و`gtag.js` و`config` واسمي الحدثين (تم تسجيل `PUBLIC_GA4_ID` في بيئة البناء المحلية فقط ثم إزالتها). البناء الافتراضي بدون المتغير ✅ `npm run verify`: 145/145 اختبار ناجح وصفر JS.
- 2026-12-25: وُثّق الربط في `docs/seo/measurement.md` و`state.md` (الـ Measurement ID `G-XQ19HF0EP0` مضبوط كمتغير `PUBLIC_GA4_ID` في Cloudflare Pages Production فقط، وغير مخزّن في المستودع). لا يظهر على الحي إلا بعد نشر جديد بأمر المالك «انشر» — لم يُعمل push/deploy. commit محلي `docs: document GA4 activation and pending deploy`.
