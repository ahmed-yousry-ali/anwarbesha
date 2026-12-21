# دليل النشر على Cloudflare Pages — موقع أنوار بيشة

هذا الدليل يشرح خطوات نشر الموقع الثابت (`dist/`) على Cloudflare Pages مجاناً من GitHub، وربط الدومين `anwarbesha.com`، والتحقق بعد النشر.

> **بوابة إلزامية قبل ربط الدومين النهائي:** لازم ينجح محلياً:
> ```bash
> npm run verify
> npm run launch-check
> ```
> `npm run launch-check` يفشل حالياً بشكل متوقع لحين وصول اللوجو الرسمي وصور الهيرو والخدمات الحقيقية وتعبئة `docs/media/PROVENANCE.md`. **ممنوع** ربط الدومين أو طلب الفهرسة قبل نجاح الأمرين.

---

## 1. متطلب الدومين

- الدومين `anwarbesha.com` حالياً واقع على صفحة Parking (الـ IP `91.195.240.94`) وليس على الموقع.
- تأكد أولاً من **ملكية الدومين وتجديده** عند المسجل (Registrar) وأنه مسجّل باسم صاحب الشركة أو باسم يسمح بالتصرّف فيه، وأنه غير منتهي ولا في فترة نقل/قفل.
- بعد تجهيز حساب Cloudflare: أضف الدومين `anwarbesha.com` من **Cloudflare Dashboard → Websites (Domains) → Add a domain** (اختر plan Free).
- Cloudflare هيدّيك **زوج Nameservers** خاص بالدومين (مثلاً `xxx.ns.cloudflare.com` و`yyy.ns.cloudflare.com`). غيّر Nameservers عند المسجل إلى القيم دي بالضبط وانتظر انتشارها (من دقائق لـ 24–48 ساعة). تحقق بأمر:
  ```bash
  nslookup -type=NS anwarbesha.com
  ```
- بعد ما يظهر الدومين **Active** في Cloudflare، كمّل نشر الموقع (الخطوات تحت). لا تغيّر إعدادات الدومين عند المسجل غير Nameservers إلا لو احتجت لاحقاً.

## 2. GitHub

- أنشئ مستودعاً جديداً على GitHub **خاصاً (Private)** باسم مقترح `anwarbesha` — بدون إضافة README أو `.gitignore` من واجهة GitHub. المستودع يحتوي ملفات داخلية للمشروع (`docs/superpowers/`، `PRODUCT.md`، وملفات مسودة محلية) لا يُفترض نشرها للعامة.
- **لو اخترت مستودعاً عاماً (Public) رغم ذلك:** لازم تشيل الملفات الداخلية `docs/superpowers/` و`PRODUCT.md` و`.superpowers/` و`.impeccable/` من المستودع **ومن تاريخ Git بالكامل** قبل أول `git push` (مثلاً بـ `git filter-repo`)، لأن حذفها في commit لاحق لا يخفيها من التاريخ العام. الملفات المحلية `.superpowers/` و`.impeccable/` مستثناة أصلاً في `.gitignore`.
- تأكد أن اسم الفرع الرئيسي `main` وأن كل التغييرات مدموجة فيه (لو كنت على فرع تطوير ادمجه أولاً)، ثم اعمل merge إلى `main` قبل الدفع:
  ```bash
  git checkout main
  git merge 2026-12-21-anwarbesha-site-implementation
  ```
- اربط الـ remote وارفع:
  ```bash
  git remote add origin https://github.com/<حسابك>/anwarbesha.git
  git push -u origin main
  ```
- **ممنوع رفع أي أسرار أو مفاتيح أو كلمات مرور** للمستودع؛ المستودع يحتوي كود الموقع والمحتوى فقط.

## 3. Cloudflare Pages

1. من Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git** (أو Import an existing Git repository).
2. اختر حساب GitHub والمستودع `anwarbesha`.
3. إعدادات البناء:
   - **Project name:** `anwarbesha`
   - **Production branch:** `main`
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variables:** `NODE_VERSION` = `22` (متطلب Astro 7 — بدونها قد يستخدم Cloudflare إصدار Node أقدم)
   - لا تضف `PUBLIC_PREVIEW` في الإنتاج نهائياً.
   - `PUBLIC_GA4_ID` اختياري: أضفه فقط لو تقرر تفعيل Google Analytics 4 لاحقاً (راجع `docs/seo/measurement.md`). أي أسرار أو متغيرات بيئة تُضبط هنا في لوحة Cloudflare فقط ولا تُكتب في الكود.
4. اضغط **Save and Deploy**. بعد أول بناء ناجح هيظهر رابط المعاينة `https://anwarbesha.pages.dev/` (ورابط فرعي لكل deployment).
5. تذكّر: ملفات `public/_headers` و`public/_redirects` تُنقل تلقائياً إلى `dist/` وتُطبّق على Cloudflare Pages (أمان، كاش immutable لـ `/_astro/*`، وتحويلات 301 لكل الروابط القديمة). لو عدّلت `docs/old-urls.md` شغّل `npm run redirects` قبل الدفع.

> **بوابة ما قبل الدفع/النشر:** قبل كل push لـ `main` بعد وصول اللوجو والصور الحقيقية شغّل محلياً `npm run verify` ثم `npm run launch-check` ولا تدفع لو فشل أي منهم.

### بديل: نشر مباشر بدون Git (اختياري)

لو حبيت تنشر من جهازك مباشرة بعد `npm run build` ونجاح `npm run launch-check`:

```bash
npx wrangler pages deploy dist --project-name anwarbesha
```

(يطلب تسجيل دخول Cloudflare أول مرة. النشر من Git هو الأساس، والبديل ده للطوارئ أو الاختبار.)

## 4. الدومين

بعد نجاح أول نشر على pages.dev:

1. **إضافة Custom domain:** من مشروع Pages → **Custom domains → Set up a custom domain** → أضف `anwarbesha.com` (الدومين لازم يكون Already Active في نفس حساب Cloudflare عشان يتم الربط تلقائياً بإعدادات DNS).
2. **تحويل `www` إلى بدون `www`:** من Cloudflare Dashboard → **Rules → Redirect Rules → Create rule** (أو Bulk Redirects):
   - **Redirect Rules (موصى به):** الـ Expression:
     ```
     (http.host eq "www.anwarbesha.com")
     ```
     الإجراء: **Dynamic redirect** → Target URL:
     ```
     concat("https://anwarbesha.com", http.request.uri.path)
     ```
     Status code: **301**، وفعّل **Preserve query string**.
   - **أو Bulk Redirects:** Source URL `www.anwarbesha.com/*` → Target URL `https://anwarbesha.com/$1` (أو ما يعادلها في واجهة Bulk Redirects) مع Status **301** و**Preserve query string**.
   - تأكد أن `www.anwarbesha.com` مربوط بمشروع Pages (سجل DNS Proxied يشير لنفس المشروع؛ يُضاف عادةً تلقائياً عند إضافة الدومين)، وإلا فلن يصل الطلب لقاعدة التحويل.
3. **SSL/TLS:** Cloudflare Dashboard → **SSL/TLS → Overview** → اختر **Automatic** أو **Full** (وليس Off/Flexible)، وفعّل **Always Use HTTPS**. انتظر حتى تصبح حالة الشهادة Active لبضع دقائق.
4. تأكد أن `https://anwarbesha.com/` و`https://www.anwarbesha.com/` يفتحان، وأن `www` يحوّل 301 إلى الدومين الأساسي بدون `www`.

## 5. الاختبار قبل ربط الدومين النهائي

قبل ما تطلب فهرسة أو تعلن الإطلاق، اختبر رابط المعاينة `https://anwarbesha.pages.dev/`:

1. **الصفحات:** تأكد أن الـ 17 صفحة القابلة للفهرسة تفتح (الرئيسية + 14 خدمة + `/من-نحن/` + `/تواصل/`) وأن `/صفحة-غير-موجودة/` ترجع صفحة 404 بـ `noindex`.
2. **تحويل 301:** تأكد أن الرابط القديم `/تنظيف-كنب-في-بيشة/` يرجع 301 إلى `/تنظيف-كنب-ببيشة/`:
   ```bash
   curl -I "https://anwarbesha.pages.dev/تنظيف-كنب-في-بيشة/"
   # على Windows PowerShell استخدم curl.exe بدل curl:
   curl.exe -I "https://anwarbesha.pages.dev/تنظيف-كنب-في-بيشة/"
   ```
   المتوقع: `HTTP/2 301` مع `location: /تنظيف-كنب-ببيشة/` (أو الرابط المطلق بنفس المسار). كرّر على عيّنة من الروابط القديمة (عربي وASCII) من `docs/old-urls.md`، وخاصة `/تنظيف-مكيفات-ببيشة/` (رابط قديم وجديد في نفس الوقت) — لازم ترجع الصفحة نفسها 200 بدون تحويل لنفسها.
3. **الملفات الأساسية:** افتح `https://anwarbesha.pages.dev/sitemap.xml` و`https://anwarbesha.pages.dev/robots.txt` وتأكد أنهم يظهرون بمحتوى صحيح وأن `robots.txt` يشير إلى `https://anwarbesha.com/sitemap.xml`.
4. **Schema:** افتح الصفحة الرئيسية وصفحة خدمة في [Google Rich Results Test](https://search.google.com/test/rich-results) و[Schema Markup Validator](https://validator.schema.org/) — لازم تظهر `LocalBusiness` و`Service`/`FAQPage`/`BreadcrumbList` بدون أخطاء وببدون حقول ممنوعة (لا تقييمات، لا أسعار، لا عناوين، لا مواعيد).
5. **الأداء:** شغّل [PageSpeed Insights](https://pagespeed.web.dev/) على وضع الموبايل للرئيسية وصفحة خدمة بعد ربط الدومين (أو على pages.dev)، وقارن بخط الأساس في `docs/seo/lighthouse-baseline.md` (المستهدف: Performance ≥ 90، Accessibility ≥ 95، Best Practices ≥ 95، SEO = 100).
6. **الوسائط والبوابة:** تأكد أن `npm run launch-check` ينجح محلياً بعد إضافة اللوجو والصور الحقيقية، وأن الصور الحقيقية تظهر في الإنتاج (لا placeholders ولا صور مكسورة).

## 6. Search Console

1. **إضافة الخاصية:** في [Google Search Console](https://search.google.com/search-console) أضف خاصية **Domain property** للدومين `anwarbesha.com` (وليس URL prefix).
   - التحقق عبر **DNS TXT** في Cloudflare DNS (أسهل وأدوم حل، لأن الدومين على Cloudflare).
   - ملاحظة: طريقة meta tag `google-site-verification` عبر `PUBLIC_GSC_VERIFICATION` غير مطبّقة حالياً في القالب — التزم بـ DNS TXT.
2. **رفع خريطة الموقع:** بعد التأكد أن الدومين النهائي شغال، GSC → **Sitemaps** → أضف `https://anwarbesha.com/sitemap.xml` → Submit. تأكد من حالة **Success** وأنه اكتشف 17 رابطاً.
3. **طلب الفهرسة:** استخدم **URL Inspection** للرئيسية وصفحات الخدمات المهمة (المكيفات، الكنب، مكافحة الحشرات، المجالس، المنازل) واضغط **Request Indexing** (بحد أقصى ~10–12 طلباً في اليوم؛ باقي الصفحات تتزامن تلقائياً عبر sitemap).
4. **مراقبة التغطية والـ 301s:** بعد أسبوعين راجع GSC → **Pages / Indexing**: تأكد أن الصفحات الـ 17 مفهرسة، وأن الروابط القديمة ترجع 301 وليست 404 أو Soft 404، وأنه لا توجد أخطاء 5xx. راجع `docs/seo/measurement.md` للروتين الأسبوعي.
5. **قاعدة إلزامية:** **ممنوع** ربط الدومين النهائي أو إرسال sitemap/fهرسة قبل نجاح `npm run launch-check` و`npm run verify` على النسخة المنشورة.

## 7. احتياطي (Backup)

- قبل تحويل الدومين أو نشره: احتفظ بنسخة كاملة من موقع الووردبريس القديم (ملفات + قاعدة بيانات + صور) في مكان آمن على جهازك أو سيرفر داخلي باسم واضح مثل `anwarbesha.com-backup-2026-12-21`، واتركها لمدة **شهر على الأقل** بعد الإطلاق.
- لا تحذف الموقع القديم ولا قاعدة بياناته من الاستضافة القديمة إلا بعد التأكد من استقرار الموقع الجديد وفهرسته.
- أي تعديل لاحق على الروابط القديمة يتم في `docs/old-urls.md` ثم `npm run redirects` و`npm run verify` قبل الدفع.

---

## ملاحظات أمان

- **ممنوع** وضع أي كلمات مرور أو Tokens أو مفاتيح API في المستودع أو في ملفات `public/`. أي متغيرات حساسة تُدار من لوحة Cloudflare (Environment variables / Secrets) فقط.
- راجع `public/_headers` بعد النشر للتأكد من رؤوس الأمان وكاش `/_astro/*` الطويل.
- أي تغيير في إعدادات Cloudflare (DNS، Redirect Rules، SSL) يُوثّق هنا بتاريخه إن كان يخص الإطلاق.
