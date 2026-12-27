# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro static site, content as Markdown files, deployed free on Cloudflare Pages from a GitHub repo. No WordPress. 301 redirects from the old WordPress URLs live in a Cloudflare `_redirects` file. Content is edited by the site owner working with Claude; a web CMS (e.g. Pages CMS) may be added later.

## Users

People in Bisha and the centers around it (Bisha governorate) who need a home or business cleaned now: a smelly or weak AC before summer, a stained sofa or majlis before guests or Eid, insects in the house. They arrive mostly from Google search and Google Maps on a phone, often in a hurry, and want to know: do they serve my area, what exactly do they do, roughly what does it cost, can I trust them, and how do I book on WhatsApp.

## Product Purpose

The site wins local Google searches in Bisha for cleaning keywords and turns visitors into WhatsApp messages and calls to the cleaning company. Success is more booked jobs from search, measured by calls and WhatsApp chats. The site owner is a referral partner who earns commission; the company does the work.

## Positioning

A real, local cleaning crew in Bisha showing its own work: real photos and videos from actual jobs, plain specific explanations of how each job is done, and honest advice, including when a customer does not need the service. Competitors in this market are classified ads (Haraj, OpenSooq) and thin template sites with no real proof.

## Operating Context

- Booking happens on WhatsApp or by phone: 0532406861 (the company's own number). No online booking or payment.
- Customers ask about price, duration, mess, whether they must be home, and guarantees.
- Summers are long and hot (40°C+), with seasonal dust; AC cleaning demand peaks before summer.
- The company will create and verify its Google Business Profile; the site must match its name, phone, and area exactly (NAP consistency).

## Capabilities and Constraints

- Highest-value services, in order: AC cleaning, sofa cleaning, pest control, majlis cleaning, general home cleaning (villas, apartments).
- Further services: carpets/moquette, water tank cleaning, drain unclogging, marble polishing/floors, kitchens and grease, post-construction cleaning, curtains and mattresses, facades and glass, commercial premises (mosques, schools, restaurants, offices).
- Service area: Bisha and all its centers and surrounding areas (بيشة وجميع مراكزها وما حولها) — confirmed 2026-12-24. No list of individual center names supplied; never invent center names.
- About 18 indexable pages total (home + 14 service pages + about + contact + privacy policy) plus a 404 with noindex, and a /blog/ section (index + articles) — verified 2026-12-27; see CLAUDE.md:37 and state.md:22.
- Prices (owner decision 2026-12-26): starting prices «تبدأ من» — home cleaning 250 SAR, majlis cleaning 150 SAR, sofa cleaning 150 SAR, carpets/moquette 150 SAR, water tanks 150 SAR, AC cleaning 50 SAR; the final price is determined after inspection or describing the place (السعر النهائي يُحدد بعد المعاينة أو وصف المكان). The other eight services (pest control, kitchen, drain unclogging, curtains and mattresses, marble, facades, post-construction, commercial): «السعر يختلف حسب الحالة — تواصل واتساب» with no number. Never state any other price or riyal amount. Durations are not supplied. No guarantee is offered. Years in business: more than 8 years (confirmed 2026-12-24).
- Arabic only, right-to-left. Mobile-first.
- Search performance is a hard requirement: fast static pages, clean semantic HTML, LocalBusiness/Service/FAQ schema.

## Brand Commitments

- Name: أنوار بيشة (Anwar Besha). Logo cropped from the company's official TikTok poster (#219) in the user-provided archive (2026-12-22); saved as `src/assets/logo.webp` and recorded in `docs/media/PROVENANCE.md`.
- Visual direction (chosen 2026-11-29): the cleaning-category standard, played straight and executed at full craft. The user picked it over distinctive directions after seeing both. References that set the craft bar: "Super Cleaners" (dribbble.com/shots/23655045) for the look, "BlueSpring" (dribbble.com/shots/26149922) for local-SEO sections and video-led proof. Main site design: `index.html` (the only direction; the green alternative was removed 2026-12-21).
- No stock photos of models: every person and job image is real footage from the company.
- Voice: Modern Standard Arabic softened with light Saudi words (وش، كذا، زين، يبغى، الحين); never Egyptian forms. First person plural, from the team. Specific over impressive; no "أفضل شركة" superlatives or generic AI phrasing.

## Evidence on Hand

- Real job videos: user-provided archive of the company's official TikTok page (`ggg1212134`), downloaded 2026-12-22 (222 files: 211 videos, 11 images; source folder `tiktok-ggg1212134/tiktok/ggg1212134`, originals untouched). Selected media is documented in `docs/media/PROVENANCE.md`: logo, hero image, four of the five priority service images (AC, sofa, majlis, home cleaning), and 8 short muted work videos with posters and Arabic WebVTT captions.
- Logo: cropped from TikTok poster #219 (only the circular emblem; the poster's unrelated text is not used) and saved as `src/assets/logo.webp`.
- Pest control media: no pest-control footage or captions found in the 222-file TikTok archive, and the owner confirmed (2026-12-23) there is no real pest-control photo available. `pest-control.md` ships without an image and the image is optional in `launch-check` until a real photo is supplied (no stock or placeholder image). When available: add the file to `src/assets/uploads/`, restore `image` frontmatter, and add a `PROVENANCE.md` row.
- Years of experience: more than 8 years (confirmed by the owner 2026-12-24). No founding year supplied; do not invent one.
- Rewritten AC cleaning article: `../anwarbesha.com-audit/content/تنظيف-مكيفات-ببيشة.md`.
- No guarantee is offered (confirmed 2026-11-30, re-confirmed 2026-12-24): never claim one anywhere.
- Street address: not supplied; omit until confirmed. Working hours: by arrangement with the client, and the phone/WhatsApp is available all day (confirmed 2026-12-24). Do not put fixed `openingHoursSpecification` in Schema.
- No legal name and no commercial registration currently (confirmed 2026-12-24): never claim either.
- No verified Google Business Profile currently (confirmed 2026-12-24).
- No pest-control photos available currently (confirmed 2026-12-24): the pest-control page stays without an image.
- Absent, must not be fabricated: Google reviews or star ratings, customer testimonials, fixed final prices (only the approved starting prices below), durations, guarantees, operational promises that are not recorded here (report after every visit, temperature measurement before/after, covering furniture/walls, water collection bag).

## Confirmed Partner Facts (2026-12-24)

Confirmed by the owner on 2026-12-24. Recorded here first as the source of truth; never extend beyond them.

- No legal name and no commercial registration currently → never claim either.
- Working hours: by agreement with the client, and the phone/WhatsApp is available all day → do not place fixed `openingHoursSpecification` in Schema.
- Service area: Bisha and all its centers and surrounding areas (بيشة وجميع مراكزها وما حولها) → no individual center names invented.
- Prices (owner decision 2026-12-26): approved starting prices «تبدأ من» — home cleaning 250 SAR, majlis cleaning 150 SAR, sofa cleaning 150 SAR, carpets/moquette 150 SAR, water tanks 150 SAR, AC cleaning 50 SAR. The final price is set after inspection or describing the place (السعر النهائي يُحدد بعد المعاينة أو وصف المكان). Other eight services: «السعر يختلف حسب الحالة — تواصل واتساب» — never state a number for them.
- Not confirmed operational promises (use neutral wording, never claim): report after every visit, measuring air temperature before/after, covering furniture/walls, water collection bag, and unverified frequency/volume claims like «أكثر الخدمات طلباً» / «أغلب البيوت».
- Years of experience: more than 8 years.
- Guarantee: none (cleaning service) → never claim a guarantee.
- Phone/WhatsApp: 0532406861 confirmed.
- No verified Google Business Profile currently.
- No pest-control photos currently → the pest-control page stays without an image.

## Product Principles

1. Proof over promises: every claim is backed by a real photo, number, or explanation, or it is left out.
2. One tap to WhatsApp or call from anywhere on the page.
3. Local, not generic: name Bisha, its centers, its heat and dust, in ways a template site could not.
4. Honest advice builds trust: say when the customer does not need the service.
5. Speed is a feature: pages must load instantly on a mid-range phone on mobile data.

## Accessibility & Inclusion

WCAG 2.2 AA. Arabic RTL with readable body sizes for older readers; large tap targets for phone and WhatsApp actions.
