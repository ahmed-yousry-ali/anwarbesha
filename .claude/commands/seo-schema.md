---
description: مراجعة أو تعديل JSON-LD من src/lib/schema.ts فقط ومن المحتوى الظاهر فقط
argument-hint: [الصفحة أو نوع Schema المطلوب]
---

# SEO schema — قواعد البيانات المنظمة

النطاق: `$ARGUMENTS` (اتركه فارغاً لمراجعة كل الـ Schema في الموقع).

## القاعدة الأولى: المصدر الوحيد

- كل JSON-LD في الموقع يُولّد من **`src/lib/schema.ts`** فقط:
  - `localBusinessSchema()` → `LocalBusiness` بـ `@id: https://anwarbesha.com/#business` (واحد فقط في كل صفحة).
  - `serviceSchema({ name, description, url })` → `Service`.
  - `faqSchema(faqs)` → `FAQPage`.
  - `breadcrumbSchema(items)` → `BreadcrumbList`.
  - `websiteSchema()` → `WebSite`.
- ممنوع كتابة `<script type="application/ld+json">` يدوياً في أي قالب `.astro` أو صفحة؛ عدّل `src/lib/schema.ts` وربطه في `src/layouts/BaseLayout.astro` / الصفحات.
- الأنواع المسموحة فقط: `LocalBusiness`, `Service`, `FAQPage`, `BreadcrumbList`, `WebSite`. أي نوع آخر (مثل `Organization`, `Review`, `Product`, `HowTo`) مرفوض.

## القاعدة الثانية: من المحتوى الظاهر فقط

- كل قيمة في JSON-LD (الاسم، الوصف، الأسئلة، الإجابات، عناصر الـ Breadcrumb) لازم تكون **منصوصة حرفياً** في الصفحة الظاهرة للزائر. ممنوع إضافة سؤال FAQ أو وصف غير موجود في المتن.
- `faqSchema` تُبنى من نفس مصفوفة `faqs` المعروضة في `FaqList`، و`serviceSchema` من `title`/`description`/`url` الظاهرة، والـ `LocalBusiness` من ثوابت `src/lib/site.ts` فقط.

## القاعدة الثالثة: الحقول الممنوعة

**ممنوع** في أي كتلة JSON-LD (قبل تأكيد صاحب الشركة في `PRODUCT.md`):

- `aggregateRating` و`review` (لا تقييمات ولا نجوم ولا آراء عملاء).
- `priceRange` وأي سعر أو عملة.
- `openingHours` / `openingHoursSpecification` (لا مواعيد عمل).
- `address` / `streetAddress` / `postalAddress` (لا عنوان شارع).
- أي ادعاء ضمان، أو سنوات خبرة، أو سجل تجاري، أو إحصائيات.

حتى بعد التأكيد: أي إضافة لازم تُسجّل في `PRODUCT.md` أولاً وتُحدّث معها اختبارات Schema.

## التحقق

- الاختبارات الحارسة: `tests/schema.test.ts` و`tests/seo-audit.test.ts` (الأنواع المسموحة، `@id` المشترك، الحقول الممنوعة، تطابق FAQ مع النص الظاهر).
- شغّل `npm run verify` بعد أي تعديل، وأصلح أي فشل قبل الـ commit.
- للتحقق الخارجي بعد النشر: اختبر صفحة من `dist/` أو الدومين في Google Rich Results Test وSchema Markup Validator.
