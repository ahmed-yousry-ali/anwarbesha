# موقع أنوار بيشة الثابت على Cloudflare Pages — خطة التنفيذ

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** بناء موقع ثابت سريع عربي RTL لشركة أنوار بيشة (تنظيف في بيشة) بتصميم الأزرق، 17 صفحة محسّنة لمحركات البحث، تحويلات 301 لكل الروابط القديمة، ونشره مجاناً على Cloudflare Pages للوصول للمركز الأول في كلمات التنظيف ببيشة.

**Architecture:** موقع Astro ثابت (صفر JavaScript إلا للضرورة) بمجلد `src/content` لملفات Markdown (خدمات + صفحات)، مكوّنات SEO وSchema تولّد JSON-LD من البيانات الظاهرة فقط، اختبارات Vitest + Cheerio بتفحص HTML المبني فعلياً في `dist/`، وتحويلات `_redirects` مولّدة من `docs/old-urls.md`، والنشر على Cloudflare Pages مجاناً من GitHub.

**Tech Stack:** Astro 5+ (static output), TypeScript strict, Vitest + Cheerio, `@fontsource-variable/readex-pro` (خط محلي), Cloudflare Pages, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-11-29-anwarbesha-site-design.md` (+ `PRODUCT.md`, `docs/old-urls.md`, والأوديت في `../anwarbesha.com-audit/`)

## Global Constraints

- عربي فقط، RTL، موبايل أولاً. الأسلوب: فصحى حديثة مخففة بكلمات سعودية خفيفة (وش، كذا، زين، يبغى، الحين) — **ممنوع** أي صيغة مصرية.
- الاسم الثابت: `أنوار بيشة`. الهاتف المعروض: `0532406861`، رابط الاتصال: `tel:+966532406861`، واتساب: `https://wa.me/966532406861`. منطقة الخدمة: `بيشة والمراكز التابعة لها` لحد ما توصل القائمة الرسمية.
- **ممنوع في أي نص أو Schema:** كلمة ضمان أو مشتقاتها (`ضمان`, `مضمون`, `نضمن`)، أي سعر أو رقم ريال، أي مدة زمنية مؤكدة، سنوات خبرة، تقييمات/نجوم/آراء عملاء، سجل تجاري، عنوان شارع، مواعيد عمل، إحصائيات أو قصص ملفّقة، صور ستوك أو موديلز، أي علامة ناقصة (`[؟]`) أو placeholder يظهر للزوار، أو صيغ AI المستهلكة (`علاوة على ذلك`, `وبالتالي`, `في عالمنا الحديث`, `أحدث التقنيات`, `أفضل شركة`).
- كل صفحة خدمة: **700 كلمة على الأقل**، **4 أسئلة FAQ على الأقل** (أهم 5 خدمات: 5 أسئلة على الأقل)، إجابة مباشرة في أول 100 كلمة، رابط سياقي لخدمتين على الأقل + الرئيسية + التواصل. صفحة الرئيسية ≥ 500 كلمة، من نحن ≥ 400، تواصل ≥ 200.
- SEO: عنوان صفحة فريد 35–65 حرف، وصف ميتا فريد 120–160 حرف، `<h1>` واحد، canonical بأصل `https://anwarbesha.com` وشرطة نهاية `/`، JSON-LD فقط من محتوى ظاهر على الصفحة.
- Schema مسموح: `LocalBusiness` (بـ `@id: https://anwarbesha.com/#business` فقط، بدون `address` أو `openingHours` أو `aggregateRating` أو `review` أو `priceRange`)، `Service`، `FAQPage`، `BreadcrumbList`، `WebSite`.
- WCAG 2.2 AA: تباين ≥ 4.5:1 للنصوص (زر الواتساب السماوي يكون نصه كحلي `--ink` مش أبيض)، skip link، alt لكل صورة، أهداف لمس ≥ 44px. حد أقصى 3 نجوم صغيرة (`✦`) في الشاشة الواحدة.
- الأداء: صفر JS إلا للضرورة، لا خطوط من Google Fonts (Readex Pro محلي عبر Fontsource)، صور WebP بأسماء عربية وصفية مع `width`/`height`/`loading`/`alt`، lazy لغير صورة الهيرو. Lighthouse mobile المستهدف: Performance ≥ 90، Accessibility ≥ 95، Best Practices ≥ 95، SEO = 100.
- الاستضافة المجانية: Cloudflare Pages (build `npm run build`, output `dist`) من GitHub، Node ≥ 22. الدومين `anwarbesha.com` حالياً واقع على Parking (`91.195.240.94`) فلازم يتأكد/يتجدد ويتم ربط nameservers قبل الإطلاق.
- كل Task يخلص بـ commit صغير بعد نجاح اختباراته. أي معلومة جديدة من صاحب الشركة (أسعار، مدد، لوجو، صور، مراكز، عنوان، مواعيد) تتسجل في `PRODUCT.md` أولاً وممنوع استخدامها قبل التأكيد.

## External Skills (installed and active 2026-12-21)

- **الكتابة العربية والمحتوى:** `arabic-human-content` (أساسي لصفحات الخدمات والمقالات) + `humanizer` + `copy-editing` + `copywriting` من marketingskills. استخدم `arabic-human-content` قبل أي صفحة محتوى، ثم `humanizer`/`copy-editing` للمراجعة (humanizer أصله للإنجليزي — طبّق مبادئه على النص العربي بدون تغيير الحقائق).
- **claude-seo:** `seo` (الـ hub) + `seo-audit`, `seo-page`, `seo-technical`, `seo-schema`, `seo-local`, `seo-maps`, `seo-content`, `seo-content-brief`, `seo-images`, `seo-sitemap`, `seo-plan`, `seo-cluster`, `seo-geo`, `seo-agentic`, `seo-drift`, `seo-publish`, `seo-backlinks`, `seo-flow`, `seo-sxo`, `seo-programmatic`, `seo-ecommerce`, `seo-hreflang`, `seo-google` وغيرهم (30 مهارة). سكربتاتها في `~/.claude/skills/seo/scripts`، الـ runtime الثقيل (Python/Chromium) يتجهز عند الحاجة بـ `"$HOME/.claude/skills/seo/scripts/claude-seo" setup`.
- **marketingskills (53):** `marketing-seo-audit` (نسخة marketingskills من seo-audit، أُعيد تسميتها لتفادي التعارض مع claude-seo)، `product-marketing`, `content-strategy`, `site-architecture`, `ai-seo`, `schema`, `cro`, `analytics`, `conversion-tracking`, `social`, `sms`, `link-building`, `local-gmb-visibility`… إلخ.
- **seo-skills من SE Ranking (32):** الأسماء غير المتعارضة كما هي (`local-gmb-visibility`, `seo-keyword-cluster`, `seo-technical-audit`, `seo-content-audit`, `seo-keyword-niche`…)، والـ 13 المتعارضة مع claude-seo اتسمّت ببادئة `sr-` (`sr-seo-content-brief`, `sr-seo-local`, `sr-seo-page`, `sr-seo-schema`, `sr-seo-sitemap`, `sr-seo-google`, `sr-seo-geo`, `sr-seo-images`, `sr-seo-plan`, `sr-seo-drift`, `sr-seo-sxo`, `sr-seo-hreflang`, `sr-seo-competitor-pages`). تحتاج SE Ranking MCP (OAuth) للبيانات الحية — مش متوصّل حالياً، فاستخدم منها المنهجية فقط لحد ما يتوصّل.
- **claude-blog (32):** `blog` (hub) + `blog-write`, `blog-brief`, `blog-outline`, `blog-seo-check`, `blog-schema`, `blog-rewrite`, `blog-analyze`, `blog-audit`, `blog-factcheck`, `blog-geo`, `blog-brand`, `blog-persona`, `blog-cluster`, `blog-strategy`… (للأدلة والمقالات في المرحلة الثانية، وأيضاً `blog-brief`/`blog-seo-check` وقت الكتابة). الـ agents الخمسة في `~/.claude/agents`.

## Review Focus

1. **Schema أو ادعاءات غير ظاهرة:** JSON-LD فيه FAQ أو بيانات غير موجودة نصاً في الصفحة أو فيه حقول ممنوعة (تقييم/عنوان/ضمان) — اختبارات `schema.test.ts` و`content.test.ts` تمنعه.
2. **كسر الروابط القديمة أو العربية:** 96 رابط قديم (عربي/ASCII) لازم يروحوا لـ 301 صحيح بدون loop؛ الرابط `/تنظيف-مكيفات-ببيشة/` قديم وجديد في نفس الوقت فلا يتحوّل لنفسه — اختبار `redirects.test.ts` يتحقق من كل الـ96.
3. **تسريب Placeholder أو صور ناقصة للإنتاج:** صور وهمية أو نصوص `[؟]` أو `صورة حقيقية:` أو صور بدون أبعاد/alt تكسر الشكل وCLS — اختبارات `media.test.ts` و`seo-audit.test.ts` وسكربت `launch-check` قبل النشر.
4. **محتوى رقيق أو مكرر أو ممنوع:** عناوين/أوصاف مكررة، أقل من 700 كلمة، FAQ أقل من المطلوب، كلمات ممنوعة أو مصرية، أو روابط داخلية مكسورة/صفحات يتيمة — اختبارات `content.test.ts` و`seo-audit.test.ts`.
5. **تراجع الأداء/الوصول:** خطوط خارجية، سكربتات حاجبة، تباين ضعيف (أبيض على سماوي)، أكثر من h1، أو شريط سفلي يغطي المحتوى — اختبارات `design.test.ts` و`seo-audit.test.ts` وLighthouse baseline.

## File Structure

```
anwarbesha-new/
├─ astro.config.mjs                # site, trailingSlash always, directory format
├─ package.json / tsconfig.json / vitest.config.ts / .gitignore
├─ CLAUDE.md                       # قواعد المشروع وSEO للأجيال الجاية
├─ .claude/commands/               # seo-audit.md, seo-brief.md, seo-schema.md, seo-links.md, seo-perf.md
├─ .github/workflows/verify.yml    # npm ci + npm run verify
├─ public/
│  ├─ _redirects                   # مولّد من scripts/generate-redirects.mjs
│  ├─ _headers                     # أمان + كاش immutable لـ /_astro/*
│  ├─ robots.txt / llms.txt / favicon.svg
│  └─ images/og-default.png        # 1200×630 براند، بدون صور ستوك
├─ scripts/
│  ├─ redirect-map.mjs             # قواعد تحويل الروابط القديمة (pure, قابلة للاختبار)
│  ├─ generate-redirects.mjs       # يكتب public/_redirects من docs/old-urls.md
│  └─ launch-check.mjs             # بوابة الإطلاق: لوجو + صور حقيقية + ممنوع placeholders
├─ src/
│  ├─ assets/uploads/              # الصور الحقيقية (أسماء عربية وصفية .webp)
│  ├─ assets/logo.svg|png          # اللوجو الرسمي (يُضاف عند توفره)
│  ├─ content.config.ts            # Zod schemas لمجموعتي services و pages
│  ├─ content/services/*.md        # 14 صفحة خدمة
│  ├─ content/pages/{about,contact}.md
│  ├─ data/work.ts                 # عناصر "من شغلنا" (صور/فيديو حقيقية فقط؛ فاضي = القسم مخفي)
│  ├─ data/site-media.ts           # homeHero + og image constants
│  ├─ lib/site.ts                  # NAP, SITE, canonicalUrl, whatsappUrl
│  ├─ lib/schema.ts                # localBusinessSchema, serviceSchema, faqSchema, breadcrumbSchema, websiteSchema
│  ├─ lib/media.ts                 # import.meta.glob للصور + getImage
│  ├─ lib/links.ts                 # getAllInternalLinks / slug↔url helpers
│  ├─ styles/global.css            # توكنز الأزرق + Readex Pro + focus + mobile bar
│  ├─ layouts/BaseLayout.astro     # html lang=ar dir=rtl, head SEO, JSON-LD, header/footer/action bar
│  ├─ components/                  # Header, Footer, ActionBar, WhatsAppLink, CtaBand, SectionHeader,
│  │                               # Breadcrumbs, FaqList, ServiceCard, RelatedServices, BookingSteps,
│  │                               # Hero, AboutPanel, WorkGallery, MediaFrame, Analytics
│  └─ pages/
│     ├─ index.astro               # الرئيسية
│     ├─ [slug].astro              # كل صفحات الخدمات + من-نحن + تواصل
│     ├─ sitemap.xml.ts            # /sitemap.xml مخصص
│     └─ 404.astro                 # noindex
├─ docs/
│  ├─ design-reference/blue-preview.html  # المعاينة الأصلية (منقولة من index.html)
│  ├─ seo/{keyword-map.md, internal-links.md, measurement.md, briefs/01..17-*.md, lighthouse-baseline.md}
│  ├─ media/PROVENANCE.md
│  └─ deploy/cloudflare.md
└─ tests/                          # smoke, schema, seo-head, design, content, home, redirects, technical, media, seo-audit
```

---

### Task 1: هيكل Astro + اختبار البداية

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `src/layouts/BaseLayout.astro`, `src/pages/index.astro`, `tests/smoke.test.ts`
- Move: `index.html` → `docs/design-reference/blue-preview.html`

**Interfaces:**
- Produces: مجلد مشروع Astro قابل للبناء بـ `npm run build`، وسكربت `npm run verify` = `npm run build && vitest run`.

- [ ] **Step 1: Write the failing test** `tests/smoke.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';

describe('smoke', () => {
  it('homepage is Arabic RTL with one h1', () => {
    const $ = cheerio.load(readFileSync('dist/index.html', 'utf8'));
    expect($('html').attr('lang')).toBe('ar');
    expect($('html').attr('dir')).toBe('rtl');
    expect($('h1').length).toBe(1);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/smoke.test.ts` — Expected: FAIL (no `dist/index.html` / no config).

- [ ] **Step 3: Scaffold the project**

`package.json` (ثبّت أحدث إصدارات مستقرة وقت التنفيذ، بحد أدنى: `astro >= 5`, `@astrojs/check`, `typescript`, `vitest`, `cheerio`, `@fontsource-variable/readex-pro`):

```json
{
  "name": "anwarbesha",
  "type": "module",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "astro dev",
    "build": "astro check && astro build",
    "preview": "astro preview",
    "test": "vitest run",
    "verify": "npm run build && npm run test",
    "redirects": "node scripts/generate-redirects.mjs",
    "launch-check": "node scripts/launch-check.mjs"
  }
}
```

`astro.config.mjs`:
```js
import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://anwarbesha.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
```

`vitest.config.ts`: `test: { environment: 'node', include: ['tests/**/*.test.ts'], testTimeout: 30000 }`.
`tsconfig.json`: `extends: "astro/tsconfigs/strict"`. `.gitignore`: `node_modules/`, `dist/`, `.astro/`, `.wrangler/`.
`src/layouts/BaseLayout.astro` مبدئياً: `<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><slot name="title" /></title></head><body><main><slot /></main></body></html>`.
`src/pages/index.astro` مبدئياً: `<BaseLayout><h1>أنوار بيشة</h1></BaseLayout>`.
انقل `index.html` إلى `docs/design-reference/blue-preview.html` ثم `npm install`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run verify` — Expected: `astro check` و`astro build` ينجحوا والاختبار PASS.

- [ ] **Step 5: Commit**

```bash
git init
git add package.json package-lock.json astro.config.mjs tsconfig.json vitest.config.ts .gitignore src tests docs/design-reference
git commit -m "chore: scaffold Astro site with test harness"
```

---

### Task 2: ثوابت الموقع + مولّدات Schema + BaseLayout SEO

**Files:**
- Create: `src/lib/site.ts`, `src/lib/schema.ts`, `tests/schema.test.ts`, `tests/seo-head.test.ts`
- Modify: `src/layouts/BaseLayout.astro`, `src/pages/index.astro`

**Interfaces:**
- `SITE = { url: 'https://anwarbesha.com', name: 'أنوار بيشة', phoneDisplay: '0532406861', phoneE164: '+966532406861', telHref: 'tel:+966532406861', whatsappUrl: 'https://wa.me/966532406861', areaServed: 'بيشة', serviceAreaText: 'بيشة والمراكز التابعة لها' }`
- `canonicalUrl(path: string): string` يرجع `new URL(path, SITE.url).href` مع `/` نهاية.
- `whatsappUrlWithText(text: string): string` يرجع `https://wa.me/966532406861?text=...` (encoded).
- `localBusinessSchema(): JsonObject` — `@context: 'https://schema.org'`, `@type: 'LocalBusiness'`, `@id: 'https://anwarbesha.com/#business'`, `name: 'أنوار بيشة'`, `url: 'https://anwarbesha.com/'`, `telephone: '+966532406861'`, `areaServed: { '@type': 'City', name: 'بيشة' }`.
- `serviceSchema(input: { name: string; description: string; url: string }): JsonObject` — `@type: 'Service'`, `provider: { '@id': 'https://anwarbesha.com/#business' }`, `areaServed: { '@type': 'City', name: 'بيشة' }`.
- `faqSchema(faqs: { q: string; a: string }[]): JsonObject` — `@type: 'FAQPage'`.
- `breadcrumbSchema(items: { name: string; url: string }[]): JsonObject` — `@type: 'BreadcrumbList'` مع `position` يبدأ من 1.
- `websiteSchema(): JsonObject` — `@type: 'WebSite'`, `name`, `url`, `inLanguage: 'ar'`.
- `BaseLayout.astro` props: `{ title: string; description: string; canonicalPath: string; schemas?: JsonObject[]; ogImage?: string; noindex?: boolean }` — يبني `<head>` كامل ويضيف `localBusinessSchema()` تلقائياً لكل الصفحات + أي schemas إضافية.

- [ ] **Step 1: Write failing unit tests** `tests/schema.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { localBusinessSchema, serviceSchema, faqSchema, breadcrumbSchema, websiteSchema } from '../src/lib/schema';

describe('schema builders', () => {
  it('LocalBusiness uses confirmed NAP only', () => {
    const s = localBusinessSchema();
    expect(s['@type']).toBe('LocalBusiness');
    expect(s['@id']).toBe('https://anwarbesha.com/#business');
    expect(s.name).toBe('أنوار بيشة');
    expect(s.telephone).toBe('+966532406861');
    expect(s.url).toBe('https://anwarbesha.com/');
    expect(s.areaServed).toEqual({ '@type': 'City', name: 'بيشة' });
    for (const key of ['aggregateRating', 'review', 'priceRange', 'openingHours', 'address'])
      expect(s[key]).toBeUndefined();
  });
  it('Service links to business @id and Bisha', () => {
    const s = serviceSchema({ name: 'تنظيف مكيفات ببيشة', description: 'وصف', url: 'https://anwarbesha.com/تنظيف-مكيفات-ببيشة/' });
    expect(s['@type']).toBe('Service');
    expect(s.provider).toEqual({ '@id': 'https://anwarbesha.com/#business' });
    expect(s.areaServed).toEqual({ '@type': 'City', name: 'بيشة' });
  });
  it('FAQPage mirrors every q/a', () => {
    const s = faqSchema([{ q: 'س1', a: 'ج1' }, { q: 'س2', a: 'ج2' }]);
    expect(s['@type']).toBe('FAQPage');
    expect((s.mainEntity as any[]).map((x) => x.name)).toEqual(['س1', 'س2']);
  });
  it('Breadcrumb positions start at 1 in order', () => {
    const s = breadcrumbSchema([{ name: 'الرئيسية', url: 'https://anwarbesha.com/' }, { name: 'الخدمات', url: 'https://anwarbesha.com/x/' }]);
    expect((s.itemListElement as any[]).map((x) => x.position)).toEqual([1, 2]);
  });
  it('WebSite schema is Arabic', () => {
    expect(websiteSchema()).toMatchObject({ '@type': 'WebSite', inLanguage: 'ar', name: 'أنوار بيشة' });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/schema.test.ts` — Expected: FAIL module not found.

- [ ] **Step 3: Implement** `src/lib/site.ts` و`src/lib/schema.ts` بالواجهات أعلاه. (لا تضيف أي مفاتيح غير المذكورة.)

- [ ] **Step 4: Write failing head test** `tests/seo-head.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';

const $ = cheerio.load(readFileSync('dist/index.html', 'utf8'));
describe('BaseLayout head', () => {
  it('has title, description, canonical and OG tags', () => {
    expect($('title').text().length).toBeGreaterThanOrEqual(35);
    expect($('meta[name="description"]').attr('content')!.length).toBeGreaterThanOrEqual(120);
    expect($('link[rel="canonical"]').attr('href')).toBe('https://anwarbesha.com/');
    expect($('meta[property="og:url"]').attr('content')).toBe('https://anwarbesha.com/');
    expect($('meta[property="og:locale"]').attr('content')).toBe('ar_SA');
    expect($('meta[name="robots"]').attr('content')).toContain('index');
  });
  it('emits parseable JSON-LD with LocalBusiness required keys', () => {
    const blocks = $('script[type="application/ld+json"]').map((_, el) => JSON.parse($(el).text())).get();
    const business = blocks.find((b: any) => b['@type'] === 'LocalBusiness') as any;
    expect(business).toBeTruthy();
    expect(business['@id']).toBe('https://anwarbesha.com/#business');
  });
});
```

- [ ] **Step 5: Implement BaseLayout** بالـ props أعلاه: `<html lang="ar" dir="rtl">`, charset, viewport, title, description, canonical `canonicalUrl(canonicalPath)`, robots (`noindex,nofollow` عند `noindex`), `og:type=website`, `og:site_name=أنوار بيشة`, `og:title`, `og:description`, `og:url`, `og:image` (افتراضي `https://anwarbesha.com/images/og-default.png`)، `og:locale=ar_SA`, `twitter:card=summary_large_image`, favicon `/favicon.svg`, skip link `<a class="skip-link" href="#main-content">تخطى إلى المحتوى</a>`, `<main id="main-content"><slot /></main>`, و`<script type="application/ld+json" set:html={JSON.stringify(s)} />` لكل schema. حدّث `src/pages/index.astro` ليمرر `title="شركة تنظيف ببيشة | أنوار بيشة لخدمات التنظيف"`, `description` (120–160 حرف تحتوي الكلمة المفتاحية), `canonicalPath="/"`, `schemas={[localBusinessSchema()]}`.

- [ ] **Step 6: Run tests** — `npm run verify` — Expected: PASS.

- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat: add site constants, schema builders and SEO base layout"`

---

### Task 3: التصميم الأزرق + الهيدر والفوتر والشريط السفلي (WCAG)

**Files:**
- Create: `src/styles/global.css`, `src/components/{Header,Footer,ActionBar,WhatsAppLink,CtaBand}.astro`, `tests/design.test.ts`
- Modify: `src/layouts/BaseLayout.astro`, `src/pages/index.astro`

**Interfaces:**
- `Header.astro` / `Footer.astro` / `ActionBar.astro` بدون props (تقرأ `SITE`).
- `WhatsAppLink.astro` props `{ class?: string; label?: string; source: string; text?: string }` — يرندر `<a href={whatsappUrl...} data-cta="whatsapp" data-cta-source={source} target="_blank" rel="noopener noreferrer">`.
- `CtaBand.astro` props `{ heading?: string; text?: string; source: string }` (افتراضي: «جاهزين نجيك اليوم» / «أرسل صورة للمكان، ونرد عليك بالسعر.»).
- `ActionBar`: على الموبايل (`≤560px`) شريط ثابت أسفل: واتساب `grid-column: 2fr` + اتصال `1fr`، بارتفاع لمس ≥ 56px، مع `padding-bottom: 110px` للفوتر. الأزرار: `data-cta="whatsapp"` و`data-cta="call"`.

- [ ] **Step 1: Write failing test** `tests/design.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import * as cheerio from 'cheerio';

const lum = (hex: string) => {
  const [r, g, b] = hex.match(/\w\w/g)!.map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe('design system', () => {
  it('meets WCAG AA contrast for text pairs', () => {
    expect(ratio('#0F1B3D', '#1EC3E8')).toBeGreaterThanOrEqual(4.5); // ink on cyan CTA
    expect(ratio('#FFFFFF', '#2457E6')).toBeGreaterThanOrEqual(4.5); // white on blue
    expect(ratio('#5D6787', '#FFFFFF')).toBeGreaterThanOrEqual(4.5); // muted on white
    expect(ratio('#FFFFFF', '#1A3FB0')).toBeGreaterThanOrEqual(4.5); // white on blue-deep
  });
  it('page has chrome, skip link, CTA links and no external fonts', () => {
    const html = readFileSync('dist/index.html', 'utf8');
    const $ = cheerio.load(html);
    expect($('a.skip-link').length).toBe(1);
    expect($('header nav a').length).toBeGreaterThanOrEqual(4);
    expect($('footer').length).toBe(1);
    expect($('a[data-cta="whatsapp"]').first().attr('href')).toMatch(/^https:\/\/wa\.me\/966532406861/);
    expect($('a[data-cta="call"]').first().attr('href')).toBe('tel:+966532406861');
    expect(html).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/);
    const css = readdirSync('dist/_astro').filter((f) => f.endsWith('.css')).map((f) => readFileSync(`dist/_astro/${f}`, 'utf8')).join('\n');
    expect(css).toMatch(/Readex Pro/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails** — `npx vitest run tests/design.test.ts` — Expected: FAIL.

- [ ] **Step 3: Implement global.css + components + integrate in BaseLayout**

`global.css` يبدأ بالتوكنز الحرفية:
```css
:root{--blue:#2457E6;--blue-deep:#1A3FB0;--cyan:#1EC3E8;--sky:#EAF3FF;--ink:#0F1B3D;--muted:#5D6787;--card:#FFFFFF;--line:#E3E9F5;--r:20px}
```
ويضم: خط Readex Pro عبر `@fontsource-variable/readex-pro` (import في BaseLayout frontmatter أو CSS)، body عربي RTL، `.wrap{max-width:1180px;margin:0 auto;padding:0 20px}`, أزرار pill، `.btn-wa{background:var(--cyan);color:var(--ink)}` (تباين AA)، `.pill-blue{background:var(--blue);color:#fff}`, كروت radius 20px، `.blob` و`.blob .ph` بإطارات عضوية، `.skip-link` مخفي إلا عند focus، `:focus-visible{outline:3px solid var(--blue);outline-offset:3px}`, `@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}`. الهيدر: logo نصي «أنوار بيشة» (يحل محله اللوجو في Task 10)، روابط: `الخدمات → /#services`، `من شغلنا → /#work`، `الأسئلة → /#faq`، `تواصل → /تواصل/`، وزر هاتف `pill-blue` بـ `tel:+966532406861`. الفوتر: روابط كل الخدمات + من نحن + تواصل + النص «أنوار بيشة · شركة تنظيف ببيشة · 0532406861». لا تضف نجوماً أكثر من 3 في أي مكوّن.

- [ ] **Step 4: Run tests** — `npm run verify` — Expected: PASS.

- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat: blue design tokens, chrome components and accessible action bar"`

---

### Task 4: خطة SEO وملفات الـ Briefs قبل كتابة أي محتوى

**Files:**
- Create: `docs/seo/keyword-map.md`, `docs/seo/internal-links.md`, `docs/seo/measurement.md`, `docs/seo/briefs/01-home.md` … `17-contact.md`

**Keywords & titles المثبتة (استخدمها حرفياً في الـ briefs والـ frontmatter):**

| # | الرابط | الكلمة المفتاحية | النية | H1 | Title (35–65 حرف) | ملف المحتوى |
|---|---|---|---|---|---|---|
| 01 | `/` | شركة تنظيف ببيشة | تجارية | تنظيف تثق فيه لبيتك في بيشة | شركة تنظيف ببيشة \| أنوار بيشة لخدمات التنظيف | `src/pages/index.astro` |
| 02 | `/تنظيف-مكيفات-ببيشة/` | تنظيف مكيفات ببيشة | تجارية | تنظيف مكيفات ببيشة | تنظيف مكيفات ببيشة \| سبليت وشباك ومركزي \| أنوار بيشة | `services/ac-cleaning.md` |
| 03 | `/تنظيف-كنب-ببيشة/` | تنظيف كنب ببيشة | تجارية | تنظيف كنب ببيشة | تنظيف كنب ببيشة \| غسيل بالبخار وإزالة البقع \| أنوار بيشة | `services/sofa-cleaning.md` |
| 04 | `/مكافحة-حشرات-ببيشة/` | مكافحة حشرات ببيشة | تجارية | مكافحة حشرات ببيشة | مكافحة حشرات ببيشة \| صراصير ونمل وبق \| أنوار بيشة | `services/pest-control.md` |
| 05 | `/تنظيف-مجالس-ببيشة/` | تنظيف مجالس ببيشة | تجارية | تنظيف مجالس ببيشة | تنظيف مجالس ببيشة \| مجالس عربية وجلسات \| أنوار بيشة | `services/majlis-cleaning.md` |
| 06 | `/تنظيف-منازل-ببيشة/` | تنظيف منازل ببيشة | تجارية | تنظيف منازل ببيشة | تنظيف منازل ببيشة \| فلل وشقق واستراحات \| أنوار بيشة | `services/home-cleaning.md` |
| 07 | `/تنظيف-سجاد-ببيشة/` | تنظيف سجاد ببيشة | تجارية | تنظيف سجاد ببيشة | تنظيف سجاد ببيشة \| غسيل موكيت وسجاد \| أنوار بيشة | `services/carpet-cleaning.md` |
| 08 | `/تنظيف-خزانات-ببيشة/` | تنظيف خزانات ببيشة | تجارية | تنظيف خزانات ببيشة | تنظيف خزانات ببيشة \| غسيل وتعقيم الخزانات \| أنوار بيشة | `services/water-tanks.md` |
| 09 | `/تسليك-مجاري-ببيشة/` | تسليك مجاري ببيشة | تجارية | تسليك مجاري ببيشة | تسليك مجاري ببيشة \| حل انسداد المواسير \| أنوار بيشة | `services/drain-unclogging.md` |
| 10 | `/جلي-رخام-ببيشة/` | جلي رخام ببيشة | تجارية | جلي رخام ببيشة | جلي رخام ببيشة \| تلميع الرخام والأرضيات \| أنوار بيشة | `services/marble-polishing.md` |
| 11 | `/تنظيف-مطابخ-ببيشة/` | تنظيف مطابخ ببيشة | تجارية | تنظيف مطابخ ببيشة | تنظيف مطابخ ببيشة \| إزالة الدهون والأفران \| أنوار بيشة | `services/kitchen-cleaning.md` |
| 12 | `/تنظيف-بعد-البناء-ببيشة/` | تنظيف بعد البناء ببيشة | تجارية | تنظيف بعد البناء ببيشة | تنظيف بعد البناء ببيشة \| إزالة مخلفات البناء \| أنوار بيشة | `services/post-construction.md` |
| 13 | `/تنظيف-ستائر-ومراتب-ببيشة/` | تنظيف ستائر ببيشة | تجارية | تنظيف ستائر ومراتب ببيشة | تنظيف ستائر ومراتب ببيشة \| غسيل وتعقيم \| أنوار بيشة | `services/curtains-mattresses.md` |
| 14 | `/تنظيف-واجهات-ببيشة/` | تنظيف واجهات ببيشة | تجارية | تنظيف واجهات ببيشة | تنظيف واجهات ببيشة \| واجهات المباني والزجاج \| أنوار بيشة | `services/facades.md` |
| 15 | `/تنظيف-المنشآت-ببيشة/` | تنظيف شركات ببيشة | تجارية | تنظيف المنشآت والشركات ببيشة | تنظيف شركات ببيشة \| مساجد ومدارس ومطاعم \| أنوار بيشة | `services/commercial.md` |
| 16 | `/من-نحن/` | أنوار بيشة | معلوماتية | من نحن | من نحن \| أنوار بيشة لخدمات التنظيف في بيشة | `pages/about.md` |
| 17 | `/تواصل/` | تواصل مع أنوار بيشة | تنقل/تحويل | تواصل معنا | تواصل معنا \| أنوار بيشة لخدمات التنظيف ببيشة | `pages/contact.md` |

- [ ] **Step 1:** اكتب `docs/seo/keyword-map.md` بالجدول فوق + الكلمات الثانوية/الكيانات لكل صفحة (مثال مكيفات: سبليت، شباك، مركزي، فلتر، كويل، بلور، خط تصريف، ريحة، كهرباء) + ملاحظة: الأدلة الثلاثة (الأسعار، متى تحتاج تنظيف كامل للمكيف، الحشرات الموسمية) **مؤجلة لما بعد الإطلاق**.
- [ ] **Step 2:** اكتب `docs/seo/briefs/01-home.md` … `17-contact.md`. استخدم `seo-content-brief`/`blog-brief` كمرجع للمنهجية (بدون اختراع أرقام)، و`arabic-human-content` لقواعد الأسلوب السعودي. كل brief لازم يحتوي الأقسام: `## الهدف والنية`، `## الجمهور`، `## Title`، `## Meta description` (120–160 حرف)، `## H1`، `## الإجابة المباشرة` (جملتين)، `## هيكل H2/H3` (أسئلة حيث تنفع + كيانات فرعية)، `## أسئلة FAQ` (4–6 بأسئلة وإجابات لا تحتوي أرقاماً غير مؤكدة)، `## روابط داخلية` (خدمتان–3 + الرئيسية + التواصل مع نص الرابط)، `## حقائق مؤكدة فقط`، `## معلومات ناقصة (تُحذف ولا تُخترع)`، `## صور مطلوبة`. استرشد بـ `../anwarbesha.com-audit/content/تنظيف-مكيفات-ببيشة.md` و`-SEO.md` في الأسلوب.
- [ ] **Step 3:** اكتب `docs/seo/internal-links.md`: جدول لكل صفحة: الخدمات المرتبطة (2–3) + روابط سياقية مقترحة + ملاحظة أن الرئيسية تربط بالخدمات الأربع المميزة (مكيفات، كنب، مجالس، حشرات) والفوتر بكل الـ14.
- [ ] **Step 4:** اكتب `docs/seo/measurement.md`: ربط Google Search Console (Domain property عبر DNS)، رفع `sitemap.xml`، قياس ضغطات واتساب/الاتصال عبر أحداث `data-cta` (GA4 عبر `PUBLIC_GA4_ID` عند توفره، أو Cloudflare Web Analytics)، وروتين أسبوعي: تصدير Queries، فلترة positions 8–20 (Striking Distance)، تحسين العنوان/H1/الإجابة المباشرة للصفحة نفسها، متابعة CTR والتحويلات، وممنوع نشر صفحات آلية مكررة.
- [ ] **Step 5: Verify briefs** — Run: `ls docs/seo/briefs/*.md | wc -l` (على PowerShell: `(Get-ChildItem docs/seo/briefs/*.md).Count`) — Expected: 17. و`Select-String` على كل ملف يحتوي `## Meta description` و`## أسئلة FAQ`.
- [ ] **Step 6: Commit** — `git add docs/seo && git commit -m "docs: add SEO keyword map, page briefs, internal link map and measurement plan"`

---

### Task 5: مجموعات المحتوى + قالب صفحات الخدمات + صفحة المكيفات

**Files:**
- Create: `src/content.config.ts`, `src/lib/links.ts`, `src/components/{Breadcrumbs,FaqList,ServiceCard,RelatedServices,BookingSteps,SectionHeader}.astro`, `src/pages/[slug].astro`, `src/content/services/ac-cleaning.md`, `src/content/pages/.gitkeep`, `tests/helpers/dist.ts`, `tests/content.test.ts`
- Modify: `tests/schema.test.ts`

**Interfaces (content schema):**
- Collection `services` (`base: './src/content/services'`): `title` (string), `h1` (string), `description` (string 120–160 chars via test), `keyword` (string), `slug` (string, بدون `/`), `order` (number), `featured` (boolean), `summary` (string), `answer` (string), `faqs` (array `{ q: string; a: string }`, min 1), `related` (array of service slugs, min 0), `image` (optional object `{ key: string; alt: string }`), `updated` (string ISO date).
- Collection `pages` (`base: './src/content/pages'`): `title`, `h1`, `description`, `keyword`, `slug`, `updated`, `answer` (optional).
- `src/pages/[slug].astro`: `getStaticPaths()` تجمع `services` + `pages` وترجع `{ params: { slug }, props: { kind: 'service' | 'page', entry } }`. لكل صفحة: `BaseLayout` بـ `title`, `description`, `canonicalPath: '/' + slug + '/'`, `schemas` = `[serviceSchema(...), faqSchema(faqs), breadcrumbSchema(...)]` (للخدمة) أو `[breadcrumbSchema(...)]` (للصفحة). ترتيب المحتوى: `Breadcrumbs` (الرئيسية → اسم الخدمة)، `<h1>{h1}</h1>`، `<p class="answer">{answer}</p>`، صورة عبر `MediaFrame` لو `image` موجود، `<Content />`، `FaqList`، `RelatedServices`، `BookingSteps`، `CtaBand`.
- `FaqList.astro` props `{ faqs: { q: string; a: string }[] }` — `<details>` واحدة مفتوحة أولاً، النص الظاهر مطابق تماماً لـ schema.
- `RelatedServices.astro` props `{ slugs: string[] }` — يقرأ collection services ويرندر كروت `ServiceCard` بالروابط `/slug/`.
- `Breadcrumbs.astro` props `{ items: { name: string; url: string }[] }` — `<nav aria-label="مسار التنقل"><ol>…` + `BreadcrumbList` schema.

- [ ] **Step 1: Write test helper + failing content tests** `tests/helpers/dist.ts`:

```ts
import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';
export const pagePath = (slug: string) => (slug === '' ? 'dist/index.html' : `dist/${slug}/index.html`);
export const load = (slug: string) => cheerio.load(readFileSync(pagePath(slug), 'utf8'));
export const mainText = (slug: string) => load(slug)('main').text().replace(/\s+/g, ' ').trim();
export const words = (text: string) => text.split(/\s+/).filter((w) => /[\u0600-\u06FFA-Za-z0-9]/.test(w)).length;
```

ثم `tests/content.test.ts` (أول جزء لصفحة المكيفات؛ يكتمل في Tasks 6–8):

```ts
import { describe, it, expect } from 'vitest';
import { load, mainText, words } from './helpers/dist';

const BANNED = /(ضمان|مضمون|نضمن|أفضل شركة|افضل شركة|تقييم|نجوم|⭐|ريال|سنوات الخبرة|\[؟\]|عايز|عاوز|إزاي|ازاي|كده|كدا|أوي|بتاع|بتاعة|دلوقتي)/;

describe('service page: تنظيف-مكيفات-ببيشة', () => {
  const slug = 'تنظيف-مكيفات-ببيشة';
  it('has one h1, keyword, canonical and enough words', () => {
    const $ = load(slug);
    expect($('h1').length).toBe(1);
    expect($('h1').text().trim()).toBe('تنظيف مكيفات ببيشة');
    expect($('title').text()).toContain('تنظيف مكيفات ببيشة');
    expect($('link[rel="canonical"]').attr('href')).toBe('https://anwarbesha.com/' + slug + '/');
    expect(words(mainText(slug))).toBeGreaterThanOrEqual(700);
    expect(mainText(slug)).not.toMatch(BANNED);
    expect(mainText(slug).slice(0, 220)).toContain('تنظيف مكيفات ببيشة');
  });
  it('has 5+ FAQs and 3+ internal links in main content', () => {
    const $ = load(slug);
    expect($('main details').length).toBeGreaterThanOrEqual(5);
    const links = $('main a[href^="/"]').map((_, a) => $(a).attr('href')).get();
    expect(new Set(links).size).toBeGreaterThanOrEqual(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails** — `npm run verify` — Expected: FAIL (route/content missing).

- [ ] **Step 3: Implement schema, route, components, helper** طبقاً للـ Interfaces أعلاه. أضف في `src/lib/links.ts`: `serviceUrl(slug: string): string` = `/${slug}/`.

- [ ] **Step 4: Write AC page content** `src/content/services/ac-cleaning.md`: انقل مقال `../anwarbesha.com-audit/content/تنظيف-مكيفات-ببيشة.md` (≈720 كلمة) واستبدل كل `[؟]` بصياغة صادقة بدون أرقام (مثال: «يختلف الوقت حسب عدد المكيفات ونوعها، ونعطيك المدة المتوقعة مع السعر على الواتساب»). Frontmatter: العنوان/الوصف/الكلمة من `-SEO.md`، `slug: تنظيف-مكيفات-ببيشة`, `h1: تنظيف مكيفات ببيشة`, `keyword: تنظيف مكيفات ببيشة`, `order: 1`, `featured: true`, `summary`, `answer`, `faqs` (6 أسئلة من ملف SEO بعد إزالة `[؟]`), `related: [تنظيف-كنب-ببيشة, تنظيف-مجالس-ببيشة, تنظيف-منازل-ببيشة]`, `updated: 2026-12-21`. أضف داخل المتن روابط سياقية لـ `/تنظيف-كنب-ببيشة/` و`/تنظيف-مجالس-ببيشة/` و`/تنظيف-منازل-ببيشة/` و`/تواصل/`، ولا تذكر ضماناً أو أسعاراً.

- [ ] **Step 5: Extend `tests/schema.test.ts`** ليتحقق لصفحة المكيفات: وجود `Service` بـ `provider['@id']` الصحيح و`url` الصحيح، `FAQPage` عدد أسئلته = عدد `details` في الصفحة وكل سؤال/جواب موجود نصاً في الصفحة، `BreadcrumbList` بترتيب صحيح، وعدم وجود أي من `aggregateRating|review|priceRange|openingHours|streetAddress` في أي JSON-LD.

- [ ] **Step 6: Run tests** — `npm run verify` — Expected: PASS.

- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat: content collections, service template and AC cleaning page"`

---

### Task 6: الصفحة الرئيسية + من نحن + تواصل

**Files:**
- Create: `src/components/{Hero,AboutPanel,WorkSection}.astro`, `src/data/work.ts`, `src/data/site-media.ts`, `src/content/pages/about.md`, `src/content/pages/contact.md`, `tests/home.test.ts`
- Modify: `src/pages/index.astro`, `tests/content.test.ts`

**Interfaces:**
- `Hero.astro` props `{ image?: { key: string; alt: string } }` — العنوان `<h1>تنظيف تثق فيه<br>لبيتك في بيشة</h1>`، شارة `شركة تنظيف محلية في بيشة`، lead من المعاينة، زر واتساب `data-cta="whatsapp"` + زر `شوف الخدمات` → `#services`، إطار blob للصورة + شارة `فريق محلي من بيشة` + بحد أقصى 3 `✦`؛ على الموبايل الصورة أولاً فوق العنوان.
- `AboutPanel.astro` — البلوك الأزرق «كلمتين عن أنوار بيشة» بنفس نص المعاينة (بدون ادعاءات)، و`<ul>` المزايا الأربع.
- `WorkSection.astro` props `{ items: WorkItem[] }` — لو `items.length === 0` يرجع `null` (القسم مش موجود). `WorkItem` في `src/data/work.ts`: `{ type: 'image' | 'video'; key: string; alt: string; caption: string; neighbourhood: string; date: string }`.
- `index.astro`: Hero → AboutPanel → `#services` (4 خدمات `featured` من collection) → WorkSection (من `work.ts` الفاضي حالياً) → `#book` BookingSteps → `#faq` FaqList → CtaBand → Footer. `schemas=[localBusinessSchema(), websiteSchema(), faqSchema(homeFaqs)]`، `title` و`description` من جدول Task 4. FAQ الرئيسية 4 أسئلة من المعاينة («لازم أكون موجود في البيت؟», «بيطلع وسخ على الأثاث؟», «تخدمون المراكز اللي حول بيشة؟», «متى ما أحتاج تنظيف كامل للمكيف؟» بإجابة صادقة بدون أرقام).
- `about.md`: `slug: من-نحن`, `h1: من نحن`, ≥ 400 كلمة، بدون سنوات خبرة/تقييمات/ضمان، تشرح طريقة الشغل والمنطقة والخدمات وروابط للخدمات والتواصل.
- `contact.md`: `slug: تواصل`, `h1: تواصل معنا`, ≥ 200 كلمة، أزرار واتساب/اتصال، «بيشة والمراكز التابعة لها»، قائمة إيش ترسل على الواتساب (نوع الخدمة، الحي/المركز، صورة، عدد الوحدات)، بدون مواعيد عمل.

- [ ] **Step 1: Write failing tests** `tests/home.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { load, mainText, words } from './helpers/dist';

describe('home + static pages', () => {
  it('home has h1, keyword in first 100 words, featured AC service and valid schemas', () => {
    const $ = load('');
    expect($('h1').length).toBe(1);
    expect(mainText('').slice(0, 800)).toContain('شركة تنظيف ببيشة');
    expect(words(mainText(''))).toBeGreaterThanOrEqual(500);
    // في Task 6 الخدمة المميزة الموجودة حالياً هي المكيفات فقط؛ خدمات Priority تُضاف في Task 7
    const featured = ['/تنظيف-مكيفات-ببيشة/'];
    for (const href of featured) expect($(`main a[href="${href}"]`).length).toBeGreaterThan(0);
    const blocks = $('script[type="application/ld+json"]').map((_, el) => JSON.parse($(el).text())).get();
    expect(blocks.some((b: any) => b['@type'] === 'LocalBusiness')).toBe(true);
    expect(blocks.some((b: any) => b['@type'] === 'FAQPage')).toBe(true);
    expect($('main details').length).toBeGreaterThanOrEqual(4);
    expect($('title').text()).toBe('شركة تنظيف ببيشة | أنوار بيشة لخدمات التنظيف');
  });
  it('about and contact pages exist with required lengths and no banned claims', () => {
    expect(words(mainText('من-نحن'))).toBeGreaterThanOrEqual(400);
    expect(words(mainText('تواصل'))).toBeGreaterThanOrEqual(200);
    expect(mainText('من-نحن')).not.toMatch(/ضمان|سنوات الخبرة|تقييم/);
    expect(load('تواصل')('a[data-cta="whatsapp"]').length).toBeGreaterThanOrEqual(2);
  });
});
```

- [ ] **Step 2: Run test to verify it fails** — `npm run verify` — Expected: FAIL.

- [ ] **Step 3: Implement components + pages + content** حسب الـ Interfaces، وحدّث `tests/content.test.ts` ليضيف `about`/`contact` للصفحات المطلوبة.

- [ ] **Step 4: Run tests** — `npm run verify` — Expected: PASS.

- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat: homepage, about and contact pages with LocalBusiness and FAQ schema"`

---

### Task 7: محتوى أهم 4 خدمات (كنب، حشرات، مجالس، منازل)

**Files:**
- Create: `src/content/services/{sofa-cleaning,pest-control,majlis-cleaning,home-cleaning}.md`
- Modify: `tests/content.test.ts`

**Interfaces:**
- `related` المثبت: كنب → `[تنظيف-مجالس-ببيشة, تنظيف-منازل-ببيشة, تنظيف-مكيفات-ببيشة]`؛ حشرات → `[تنظيف-منازل-ببيشة, تنظيف-مكيفات-ببيشة, تنظيف-كنب-ببيشة]`؛ مجالس → `[تنظيف-كنب-ببيشة, تنظيف-منازل-ببيشة, تنظيف-مكيفات-ببيشة]`؛ منازل → `[تنظيف-مكيفات-ببيشة, تنظيف-كنب-ببيشة, تنظيف-مجالس-ببيشة, مكافحة-حشرات-ببيشة]`.

- [ ] **Step 1: Write failing test** — في `tests/content.test.ts` عرّف `PRIORITY_SERVICES = ['تنظيف-مكيفات-ببيشة','تنظيف-كنب-ببيشة','مكافحة-حشرات-ببيشة','تنظيف-مجالس-ببيشة','تنظيف-منازل-ببيشة']` و`MIN_FAQS = { 'تنظيف-مكيفات-ببيشة': 6, 'تنظيف-كنب-ببيشة': 5, 'مكافحة-حشرات-ببيشة': 5, 'تنظيف-مجالس-ببيشة': 5, 'تنظيف-منازل-ببيشة': 5 }` واختبر لكل الخدمات في `PRIORITY_SERVICES`: وجود الصفحة، h1 = frontmatter h1، عدد كلمات ≥700، عدد FAQ ≥ الحد، عدم وجود كلمات ممنوعة، وجود ≥3 روابط داخلية في `<main>`، وكل `related` له صفحة مبنية. وأضف في `tests/home.test.ts` اختبار الرئيسية: وجود روابط الخدمات الأربعة المميزة (`/تنظيف-مكيفات-ببيشة/`, `/تنظيف-كنب-ببيشة/`, `/تنظيف-مجالس-ببيشة/`, `/مكافحة-حشرات-ببيشة/`). (القائمة الكاملة 14 خدمة تُضاف في Task 8.) شغّل `npm run verify` — Expected: FAIL (4 صفحات ناقصة).
- [ ] **Step 3: Write the 4 content files** بالـ frontmatter والـ briefs من Task 4. استدعِ skill `arabic-human-content` لقواعد الكتابة و`humanizer`/`copy-editing` للمراجعة قبل الـ commit:
  - `sofa-cleaning.md`: كلمة `تنظيف كنب ببيشة`، sections: ليش الكنب في بيشة يتوسخ بسرعة (غبار/شمس/استخدام يومي بدون أرقام)، متى تحتاج غسيل، خطوات الغسيل بالبخار والشفط، البقع الصعبة، مدة الجفاف (بدون رقم مؤكد: «حسب نوع القماش والتهوية»)، نصائح تحافظ على الكنب، 5 FAQ، روابط سياقية.
  - `pest-control.md`: كلمة `مكافحة حشرات ببيشة`، الحشرات الشائعة (صراصير، نمل، بق، فئران)، خطوات الفحص والرش، السلامة مع الأطفال والحيوانات دون ادعاء «آمن 100%»، متى تحتاج متابعة، علامات وجود حشرات، وقاية، 5 FAQ.
  - `majlis-cleaning.md`: كلمة `تنظيف مجالس ببيشة`، المجالس العربية والجلسات الأرضية والسجاد تحتها، خطوات الغسيل، البقع والروائح، 5 FAQ.
  - `home-cleaning.md`: كلمة `تنظيف منازل ببيشة`، فلل وشقق واستراحات وأقسام الخدمات الصغيرة (شقق بعد التسليم، قبل رمضان/الانتقال) وروابط للخدمات الفرعية، 5 FAQ.
- [ ] **Step 3: Run tests** — `npm run verify` — Expected: PASS.
- [ ] **Step 4: Commit** — `git add -A && git commit -m "content: priority service pages (sofa, pest, majlis, home cleaning)"`

---

### Task 8: باقي صفحات الخدمات (9 خدمات)

**Files:**
- Create: `src/content/services/{carpet-cleaning,water-tanks,drain-unclogging,marble-polishing,kitchen-cleaning,post-construction,curtains-mattresses,facades,commercial}.md`
- Modify: `tests/content.test.ts` (تأكيد أن كل الـ14 موجودة)

**Interfaces:**
- `related` المثبت: سجاد → `[تنظيف-كنب-ببيشة, تنظيف-مجالس-ببيشة, تنظيف-منازل-ببيشة]`؛ خزانات → `[تنظيف-منازل-ببيشة, تنظيف-مطابخ-ببيشة, مكافحة-حشرات-ببيشة]`؛ تسليك مجاري → `[تنظيف-منازل-ببيشة, تنظيف-مطابخ-ببيشة, تنظيف-المنشآت-ببيشة]`؛ رخام → `[تنظيف-منازل-ببيشة, تنظيف-بعد-البناء-ببيشة, تنظيف-المنشآت-ببيشة]`؛ مطابخ → `[تنظيف-منازل-ببيشة, تنظيف-بعد-البناء-ببيشة, تنظيف-المنشآت-ببيشة]`؛ بعد البناء → `[تنظيف-منازل-ببيشة, جلي-رخام-ببيشة, تنظيف-واجهات-ببيشة]`؛ ستائر ومراتب → `[تنظيف-كنب-ببيشة, تنظيف-مجالس-ببيشة, تنظيف-منازل-ببيشة]`؛ واجهات → `[تنظيف-بعد-البناء-ببيشة, تنظيف-المنشآت-ببيشة, تنظيف-منازل-ببيشة]`؛ المنشآت → `[مكافحة-حشرات-ببيشة, تنظيف-منازل-ببيشة, تنظيف-واجهات-ببيشة]`.

- [ ] **Step 1:** في `tests/content.test.ts` أضف `REQUIRED_SERVICES` (كل الـ14) واستبدل `PRIORITY_SERVICES` بيها، وشغّل `npm run verify` — Expected: FAIL (9 صفحات ناقصة).
- [ ] **Step 2: Write the 9 content files** طبقاً لجدول Task 4 وbriefs Task 4 (استخدم `arabic-human-content` + `humanizer`/`copy-editing`): كل ملف ≥700 كلمة، 4 FAQ، إجابة مباشرة، خطوات عملية، مواد/طرق بدون أسماء منتجات أو أرقام غير مؤكدة، رابط سياقي لخدمتين على الأقل + `/` + `/تواصل/`، وبدون أي كلمات ممنوعة. (صفحة المنشآت تغطي المساجد والمدارس والمطاعم والمكاتب والمستودعات؛ صفحة المنازل تغطي الخدمات الصغيرة ذات الصلة.)
- [ ] **Step 3: Run tests** — `npm run verify` — Expected: PASS.
- [ ] **Step 4: Commit** — `git add -A && git commit -m "content: remaining nine service pages"`

---

### Task 9: التحويلات 301 + Sitemap + Robots + 404 + Headers

**Files:**
- Create: `scripts/redirect-map.mjs`, `scripts/generate-redirects.mjs`, `public/_redirects` (مولّد), `src/pages/sitemap.xml.ts`, `src/pages/404.astro`, `public/robots.txt`, `public/_headers`, `public/llms.txt`, `tests/redirects.test.ts`, `tests/technical.test.ts`
- Modify: `package.json` (already has redirects script)

**Interfaces:**
- `scripts/redirect-map.mjs` يصدّر `NEW_SERVICE_SLUGS`, `NEW_PAGE_SLUGS`, `mapOldSlug(slug: string): string` (pure) و`SPECIAL_RULES: string[]`.
- `scripts/generate-redirects.mjs` يقرأ `docs/old-urls.md` (96 سطر جدول)، يتجاهل أي old slug يساوي صفحة جديدة (المكيفات فقط)، يحوّل الباقي عبر `mapOldSlug`، ويكتب `public/_redirects`. لو أي slug لم يطابق قاعدة يفشل السكربت (exit 1) ولا يستخدم fallback صامت.
- ترتيب القواعد (أول تطابق يفوز؛ عدّل الترتيب/الاستثناءات لحد ما يعدّي الاختبار):
  0. **خريطة الروابط اللاتينية (ASCII) أولاً:** `rsh-mbiddt-bisha-2026` → `/مكافحة-حشرات-ببيشة/`، `tnzif-mtabkh-tjaryya-2026` → `/تنظيف-مطابخ-ببيشة/`، `tnzif-mjalss-bisha-2026` → `/تنظيف-مجالس-ببيشة/`، `tnzif-khznat-qlwya-2026` → `/تنظيف-خزانات-ببيشة/`، `tlmy3-rkhm-bisha-2026` → `/جلي-رخام-ببيشة/`، `mkafha-srasir-bisha-2026` → `/مكافحة-حشرات-ببيشة/`، `tnzif-wajhat-mbani-2026` → `/تنظيف-واجهات-ببيشة/`، `tnzif-sjad-bisha-2026` → `/تنظيف-سجاد-ببيشة/`، `mkafha-nml-bisha-2026` → `/مكافحة-حشرات-ببيشة/`.
  1. `/(مكيف)/` → `/تنظيف-مكيفات-ببيشة/`
  2. `/كنب/` → `/تنظيف-كنب-ببيشة/`
  3. `/مجالس/` → `/تنظيف-مجالس-ببيشة/`
  4. `/(حشرات|البق|الفئران|القوارض|النمل|الصراصير|العته|العتة)/` → `/مكافحة-حشرات-ببيشة/`
  5. `/خزانات/` → `/تنظيف-خزانات-ببيشة/`
  6. `/(تسليك|المجاري|مجاري)/` → `/تسليك-مجاري-ببيشة/`
  7. `/(رخام|باركيه|سيراميك|أرضيات|الخشب)/` → `/جلي-رخام-ببيشة/`
  8. `/(مطابخ|دهون|شفاطات|مداخن|بوتاجاز|ثلاجة|الأجهزة-الكهربائية)/` → `/تنظيف-مطابخ-ببيشة/`
  9. `/(ما-بعد-البناء|بعد-البناء|بعد-التسليم|المباني-الجديدة|القصور-والمباني)/` → `/تنظيف-بعد-البناء-ببيشة/`
  10. `/(ستائر|مراتب|الفرش|الثريات|النجف)/` → `/تنظيف-ستائر-ومراتب-ببيشة/`
  11. `/(سجاد|موكيت)/` → `/تنظيف-سجاد-ببيشة/`
  12. `/(واجهات|الزجاج|الحوائط|الأسقف|الشرفات)/` → `/تنظيف-واجهات-ببيشة/`
  13. `/(شركات|المصانع|مصانع|مستودعات|المستشفيات|مستشفيات|الفنادق|فنادق|المطاعم|مطاعم|المساجد|مساجد|المصليات|مصليات|المدارس|مدارس|المكاتب|مكاتب|صالات-الأفراح|تعقيم-المدارس|المنشآت)/` → `/تنظيف-المنشآت-ببيشة/`
  14. `/(عزل|بالرياض|برياض|مواضيع-مهمة|السيارات|شركة-تنظيف-بيشه|شركة-تنظيف-ببيشة|تنظيف-في-بيشة)/` → `/`
  15. `/(منازل|فلل|شقق|قصور|استراحات|خيام|بيوت|المنزل|رمضان|الانتقال|المهجورة|بالبخار|تعقيم|الحدائق|المسابح|الحمامات|غرف-الأطفال|الكلس|الأثاث)/` → `/تنظيف-منازل-ببيشة/`
- `SPECIAL_RULES`:
```
/category/* / 301
/tag/* / 301
/author/* / 301
/page/* / 301
/feed/ / 301
/comments/feed/ / 301
/sitemap_index.xml /sitemap.xml 301
/post-sitemap.xml /sitemap.xml 301
/page-sitemap.xml /sitemap.xml 301
/category-sitemap.xml /sitemap.xml 301
/author-sitemap.xml /sitemap.xml 301
```
+ لكل old slug: `/{slug}/feed/ / 301`. **ممنوع** وجود `/wp-admin`, `/wp-login.php`, `/xmlrpc.php` في `_redirects` (تسيب 404 طبيعي).
- لضمان مطابقة العربية: كل قاعدة تُكتب مرتين لو اختلفت: بالمسار الخام UTF-8 وبـ `encodeURI(path)`، بنفس الهدف (301). (اختبار يطالب بالمسار الخام على الأقل.)
- `sitemap.xml.ts`: `GET` يرجع XML `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` بكل الـ17 صفحة `https://anwarbesha.com/<slug>/` + `lastmod` من `updated`، بدون 404.
- `robots.txt`: `User-agent: *` / `Allow: /` / `Sitemap: https://anwarbesha.com/sitemap.xml`.
- `public/_headers`:
```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```
- `404.astro`: `BaseLayout` بـ `noindex` + رسالة عربية + روابط للرئيسية والخدمات.
- `llms.txt`: تعريف مختصر (الاسم، الخدمات، المنطقة، الهاتف، الروابط المهمة).

- [ ] **Step 1: Write failing tests** `tests/redirects.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const md = readFileSync('docs/old-urls.md', 'utf8');
const oldSlugs = [...md.matchAll(/^\|\s*\d+\s*\|[^|]+\|[^|]+\|\s*([^|]+?)\s*\|/gm)].map((m) => m[1].replace(/\s*\(.*$/, '').trim());
const redirects = readFileSync('dist/_redirects', 'utf8');
const newSlugs = ['تنظيف-مكيفات-ببيشة','تنظيف-كنب-ببيشة','مكافحة-حشرات-ببيشة','تنظيف-مجالس-ببيشة','تنظيف-منازل-ببيشة','تنظيف-سجاد-ببيشة','تنظيف-خزانات-ببيشة','تسليك-مجاري-ببيشة','جلي-رخام-ببيشة','تنظيف-مطابخ-ببيشة','تنظيف-بعد-البناء-ببيشة','تنظيف-ستائر-ومراتب-ببيشة','تنظيف-واجهات-ببيشة','تنظيف-المنشآت-ببيشة','من-نحن','تواصل'];

describe('old URL redirects', () => {
  it('inventory has 96 old URLs', () => expect(oldSlugs.length).toBe(96));
  it('every old URL either is a new page or 301s to an existing target', () => {
    for (const slug of oldSlugs) {
      if (slug === 'تنظيف-مكيفات-ببيشة') {
        expect(existsSync(`dist/${slug}/index.html`)).toBe(true);
        expect(redirects).not.toMatch(new RegExp(`^/${slug}/\\s`, 'm'));
        continue;
      }
      const rule = redirects.split('\n').find((l) => l.startsWith(`/${slug}/ `));
      expect(rule, `missing rule for ${slug}`).toBeTruthy();
      const [, target, code] = rule!.split(/\s+/);
      expect(code).toBe('301');
      expect(target === '/' || newSlugs.includes(target.replace(/^\/|\/$/g, ''))).toBe(true);
    }
  });
  it('wildcards exist and wp paths are not redirected', () => {
    for (const p of ['/category/*', '/tag/*', '/author/*', '/page/*', '/feed/']) expect(redirects).toContain(p);
    expect(redirects).not.toMatch(/wp-admin|wp-login\.php|xmlrpc\.php/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails** — `npm run verify` — Expected: FAIL.

- [ ] **Step 3: Implement scripts + pages + public files** طبقاً للـ Interfaces، ثم `npm run redirects` (يُدرج في `prebuild` أو ينفذ قبل البناء — اختر: أضف `"prebuild": "node scripts/generate-redirects.mjs"` في `package.json`).

- [ ] **Step 4: Write technical tests** `tests/technical.test.ts`: robots يحتوي `Sitemap: https://anwarbesha.com/sitemap.xml`; sitemap.xml يحتوي 17 `<loc>` وكلها تنتهي بـ `/` وملفها موجود في `dist/` ولا يحتوي `404`; `dist/404.html` موجود ويحتوي `noindex`; `dist/_headers` يحتوي الهيدرز الثلاثة و`/_astro/*` immutable; `dist/llms.txt` يحتوي `0532406861`.

- [ ] **Step 5: Run tests** — `npm run verify` — Expected: PASS.

- [ ] **Step 6: Commit** — `git add -A && git commit -m "feat: 301 redirects for all old URLs, sitemap, robots, headers and 404"`

---

### Task 10: مسار الصور الحقيقية + "من شغلنا" + بوابة الإطلاق

**Files:**
- Create: `src/lib/media.ts`, `src/components/{MediaFrame,WorkGallery}.astro`, `scripts/launch-check.mjs`, `tests/media.test.ts`, `docs/media/PROVENANCE.md`, `public/images/og-default.png` (1200×630 براند بسيط بدون صور أشخاص)
- Modify: `src/components/{Hero,AboutPanel}.astro` أو الصفحات لاستخدام `MediaFrame`، `src/content/services/*.md` (اختياري: حقول `image`)، `CLAUDE.md`/deploy docs

**Interfaces:**
- `src/lib/media.ts`: `import.meta.glob<{ default: ImageMetadata }>('/src/assets/uploads/*.{webp,jpg,jpeg,png}', { eager: true })` و`getImage(key: string): ImageMetadata`.
- `src/data/site-media.ts`: `export const homeHero = { key: 'صورة-فريق-تنظيف-بيشة.webp', alt: 'فريق أنوار بيشة أثناء تنظيف بيت في بيشة' }` (الاسم الوصفي النهائي حسب الصورة الحقيقية الواصلة).
- `MediaFrame.astro` props `{ image?: { key: string; alt: string }; purpose: string; priority?: boolean; class?: string }`:
  - لو `image` موجود والملف موجود: `<Image src={getImage(image.key)} alt={image.alt} widths={[480, 800, 1200]} sizes="(max-width: 900px) 90vw, 560px" loading={priority ? 'eager' : 'lazy'} fetchpriority={priority ? 'high' : undefined} />`.
  - لو غير موجود: في وضع التطوير فقط (`import.meta.env.PUBLIC_PREVIEW === 'true'`) يرندر `<div class="ph" data-placeholder role="img" aria-label={purpose}><b>{purpose}</b></div>`؛ في build الإنتاج يرندر `null` (ممنوع placeholder يوصل للزوار).
- `WorkGallery.astro` props `{ items: WorkItem[] }` — صور/فيديو (فيديو `preload="none"` مع poster + `loading="lazy"`)، يعرض الحي والتاريخ لو موجودين؛ لو `items` فاضي يرجع `null`. استخدمه في `WorkSection.astro`.
- `scripts/launch-check.mjs`: يصدّر `validateLaunch(input: { logoExists: boolean; heroExists: boolean; missingServiceImages: string[]; provenanceOk: boolean; placeholdersInDist: string[] }): string[]` (ترجع قائمة أخطاء عربية؛ فاضية = سليم). عند تشغيله كسكربت (guard بـ `import.meta.url === pathToFileURL(process.argv[1]).href`) يفحص: وجود `src/assets/logo.*`; وجود ملف `homeHero.key` في `src/assets/uploads/`; وجود `image.key` في frontmatter لكل من الخدمات الخمس الأولى (مكيفات، كنب، حشرات، مجالس، منازل); عدم وجود `data-placeholder` أو `صورة حقيقية:` أو `[؟]` أو `class="ph"` في `dist/**/*.html`; `docs/media/PROVENANCE.md` فيه سطر لكل صورة مستخدمة. عند الفشل: يطبع قائمة النواقص ويخرج بكود 1.
- `docs/media/PROVENANCE.md`: جدول: `الملف | المصدر (صاحب الشركة) | نوع الشغل | الحي | التاريخ | إذن النشر | الأبعاد/الصيغة`.
- `Header.astro` (تعديل): يستخدم `src/assets/logo.*` لو موجود (عبر `import.meta.glob`) وإلا النص «أنوار بيشة» كـ fallback؛ و`launch-check` يضمن وجود اللوجو قبل النشر.

- [ ] **Step 1: Write failing tests** `tests/media.test.ts` (وحدة لـ `MediaFrame` لا تُختبر بسهولة بدون صور؛ اختبر بدلاً منها: كل `<img>` في `dist/**/*.html` له `alt` غير فارغ و`width`/`height`/`loading`، ولا يوجد `src` خارجي http، ولا يوجد `class="ph"` أو `data-placeholder` في build عادي؛ واختبر دالة `validateLaunch({logoExists, heroExists, serviceImages})` المستوردة من `scripts/launch-check.mjs` ترجع أخطاء عند نقص اللوجو/الصور وترجع `[]` عند اكتمالها).
- [ ] **Step 2: Run test to verify it fails** — `npm run verify` — Expected: FAIL.
- [ ] **Step 3: Implement** الملفات والمكوّنات أعلاه؛ شغّل `npm run dev` مع `PUBLIC_PREVIEW=true` لمعاينة الشكل بالـ placeholders أثناء التطوير، و`npm run verify` للبناء الإنتاجي النظيف.
- [ ] **Step 4: Run tests** — `npm run verify` — Expected: PASS. (وبعد وصول الصور الحقيقية: `npm run build && npm run launch-check` لازم ينجح قبل النشر.)
- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat: media pipeline, work gallery, provenance doc and launch gate"`

---

### Task 11: تدقيق SEO شامل + الأداء + Analytics + README

**Files:**
- Create: `src/components/Analytics.astro`, `tests/seo-audit.test.ts`, `docs/seo/lighthouse-baseline.md`, `README.md`
- Modify: `src/layouts/BaseLayout.astro` (يرندر `Analytics`)، `tests/content.test.ts` (إن لزم)

**Interfaces:**
- `Analytics.astro`: لو `import.meta.env.PUBLIC_GA4_ID` موجود يرندر سكربت gtag.js + تهيئة GA4 + سكربت صغير يرسل حدث `whatsapp_click` / `call_click` عند النقر على `[data-cta]`; لو غير موجود لا يرندر أي شيء (صفر JS في build الافتراضي). لا ترندر أي شيء خارجي في verify.
- `tests/seo-audit.test.ts` يفحص كل `dist/**/index.html` (17 صفحة) و`dist/404.html` (noindex فقط):
  - كل صفحة: `<html lang="ar" dir="rtl">`، h1 واحد، title وdescription موجودين وغير مكررين، title 35–65 حرف، description 120–160، canonical = `https://anwarbesha.com` + مسار الصفحة + `/`، `og:title/og:description/og:url/og:image`، skip link موجود.
  - لا يوجد `http://` ولا `localhost` ولا `fonts.googleapis.com` في أي HTML/CSS مبني، ولا `wp-content` روابط داخلية.
  - كل روابط داخلية `href^="/"` و`src^="/"` تتحول لملف موجود في `dist/` (index.html للمجلدات أو الملف نفسه)؛ زحف من `/` يوصل لكل الـ16 صفحة الأخرى (لا صفحات يتيمة).
  - كل `img` له `alt` و`width` و`height` و`loading`؛ لا صور خارجية.
  - كل `script[type="application/ld+json"]` يفتح بـ `@context: 'https://schema.org'` ونوعه ضمن المسموح فقط؛ لا مفاتيح `aggregateRating|review|priceRange|openingHours|streetAddress`؛ `LocalBusiness` واحد في كل صفحة بنفس `@id`.
- `README.md`: نظرة عامة، تشغيل (`npm install`, `npm run dev`, `PUBLIC_PREVIEW=true npm run dev`), بناء واختبار (`npm run verify`), إضافة/تعديل صفحة خدمة (frontmatter + brief), إضافة صور (`PROVENANCE.md` + launch-check), النشر (رابط docs/deploy/cloudflare.md).

- [ ] **Step 1: Write failing test** `tests/seo-audit.test.ts` بالفحوصات أعلاه.
- [ ] **Step 2: Run test to verify it fails** — `npm run verify` — Expected: FAIL لبعض الفحوصات (أكمل النواقص: analytics، روابط يتيمة إن وجدت، إلخ).
- [ ] **Step 3: Implement/fix** لحد ما `npm run verify` ينجح بالكامل.
- [ ] **Step 4: Lighthouse mobile baseline** — شغّل `npm run preview -- --host 127.0.0.1 --port 4321` في الخلفية ثم `npx lighthouse http://127.0.0.1:4321/ --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --output=json --output-path=lighthouse-home.json --chrome-flags="--headless=new"`، وكرر لصفحة `/تنظيف-مكيفات-ببيشة/`، وسجّل الدرجات في `docs/seo/lighthouse-baseline.md`. Expected: Performance ≥90، Accessibility ≥95، Best Practices ≥95، SEO = 100 (لو أقل، أصلح السبب وأعد القياس). احذف `lighthouse-home.json` من الـ repo وأضفه لـ `.gitignore`.
- [ ] **Step 5: Commit** — `git add -A && git commit -m "test: full SEO/a11y audit, analytics hook and README"`

---

### Task 12: قواعد Claude + أوامر SEO + CI + دليل النشر على Cloudflare Pages

**Files:**
- Create: `CLAUDE.md`, `.claude/commands/{seo-audit,seo-brief,seo-schema,seo-links,seo-perf}.md`, `.github/workflows/verify.yml`, `docs/deploy/cloudflare.md`

**Interfaces:**
- `CLAUDE.md` (مشروع): ملخص الهدف، روابط `PRODUCT.md`/spec/plan، القيود الممنوعة (بدون اختراع أرقام/ضمان/تقييمات/صور ستوك)، قواعد الأسلوب السعودي الخفيف، طريقة إضافة صفحة خدمة (brief → markdown → `npm run verify`)، أوامر التشغيل، وقاعدة: أي تعديل SEO يتبعه `npm run verify`.
- `.claude/commands/seo-audit.md`: افتح `dist/**/*.html` المبني فعلاً وافحص العناوين/الأوصاف/الـh1/canonical/alt/الروابط المكسورة/JSON-LD، وشغّل `npm run verify`، واذكر مسارات الملفات وأرقام الأسطر لأي إصلاح.
- `.claude/commands/seo-brief.md`: قبل كتابة أي صفحة اكتب brief في `docs/seo/briefs/` بالنية والكيانات وH2/FAQ والروابط الداخلية من `keyword-map.md`، وبدون أي أرقام غير مؤكدة.
- `.claude/commands/seo-schema.md`: أي JSON-LD يتولد من `src/lib/schema.ts` فقط، من محتوى ظاهر، وممنوع `aggregateRating`/`review`/`priceRange`/`openingHours`/`address` قبل التأكيد.
- `.claude/commands/seo-links.md`: راجع `docs/seo/internal-links.md` وخريطة الروابط و`related`، واقترح روابط سياقية بنصوص طبيعية بين الصفحات، وتأكد أن كل صفحة ليها ≥3 روابط داخلية ومش يتيمة.
- `.claude/commands/seo-perf.md`: راجع `tests/seo-audit.test.ts` و`docs/seo/lighthouse-baseline.md`: لا خطوط خارجية، صور بأبعادها، lazy لغير الهيرو، صفر JS غير ضروري، وقِس Lighthouse قبل/بعد.
- `.github/workflows/verify.yml`:
```yaml
name: verify
on: [push, pull_request]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run verify
```
- `docs/deploy/cloudflare.md`:
  1. **متطلب الدومين:** `anwarbesha.com` حالياً على Parking (`91.195.240.94`) — تأكد من ملكيته/تجديده، وبعدها غيّر Nameservers عند المسجل للقيم اللي Cloudflare يدّيها عند إضافة الدومين.
  2. **GitHub:** أنشئ repo (مثلاً `anwarbesha`) وارفع `main` (`git remote add origin ... && git push -u origin main`).
  3. **Cloudflare Pages:** Dashboard → Workers & Pages → Create → Pages → Connect to Git → اختر الـ repo؛ Project name `anwarbesha`; Production branch `main`; Framework preset `Astro`; Build command `npm run build`; Build output `dist`; Environment variable `NODE_VERSION=22` (وزر `npm run launch-check` محلياً قبل الدفع/النشر بعد وصول الصور واللوجو). لو حبيت النشر المباشر بدون Git: `npx wrangler pages deploy dist --project-name anwarbesha`.
  4. **الدومين:** أضف Custom domain `anwarbesha.com` للـ Pages project؛ اعمل Redirect Rule في Cloudflare من `www.anwarbesha.com/*` إلى `https://anwarbesha.com/$1` بـ 301 (أو Bulk Redirect)؛ SSL/TLS mode Automatic/Full.
  5. **الاختبار قبل ربط الدومين النهائي:** جرّب `https://anwarbesha.pages.dev/` وتأكد إن الصفحات الـ17 بتفتح، و`curl -I "https://anwarbesha.pages.dev/تنظيف-كنب-في-بيشة/"` يرجع 301 لـ `/تنظيف-كنب-ببيشة/`، و`sitemap.xml` و`robots.txt` شغالين، واختبر Schema في Rich Results Test وPageSpeed Insights موبايل.
  6. **Search Console:** أضف Domain property عبر DNS TXT (أو استخدم `PUBLIC_GSC_VERIFICATION` meta tag)، ارفع `https://anwarbesha.com/sitemap.xml`، اطلب فهرسة الرئيسية وصفحات الخدمات المهمة، وراقب 301s بعد أسبوعين. **ممنوع** ربط الدومين قبل نجاح `npm run launch-check` و`npm run verify`.
  7. **احتياطي:** سيب نسخة الووردبريس القديمة (`anwarbesha.com-backup-2026-12-21`) على الجهاز/سيرفر داخلي لمدة شهر على الأقل.

- [ ] **Step 1:** اكتب الملفات أعلاه كما هي.
- [ ] **Step 2: Verify** — Run: `npm run verify` — Expected: PASS. وتأكد أن `.github/workflows/verify.yml` صياغته YAML صحيحة (بدون tabs).
- [ ] **Step 3: Commit** — `git add -A && git commit -m "docs: Claude SEO commands, CI workflow and Cloudflare Pages deploy guide"`

---

## ملاحظات ما بعد الإطلاق (Phase 2 — خارج هذه الخطة)

- الأدلة الثلاثة (أسعار التنظيف في بيشة، متى تحتاج تنظيف كامل للمكيف، دليل الحشرات الموسمية) تتكتب بعد الإطلاق ولما توصل الأسعار/المعلومات المؤكدة.
- روتين Striking Distance: كل أسبوع صدّر Queries من Search Console، راجع الكلمات في المراكز 8–20، حسّن نفس الصفحة (Title/H1/أول فقرة/FAQ) ثم `npm run verify` وانشر.
- Google Business Profile: مسؤولية صاحب الشركة، والموقع يطابق الاسم والهاتف والمنطقة بالحرف.
