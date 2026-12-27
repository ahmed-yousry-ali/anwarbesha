import { SITE, canonicalUrl } from './site';

export type JsonObject = Record<string, unknown>;

const SCHEMA_CONTEXT = 'https://schema.org';
const BUSINESS_ID = `${SITE.url}/#business`;
const AREA_SERVED = { '@type': 'AdministrativeArea', name: SITE.serviceAreaText };

/**
 * LocalBusiness built from confirmed NAP and owner-confirmed facts only.
 * Deliberately omits address, openingHours/openingHoursSpecification, review
 * and aggregateRating. The only approved price signal is the starting price
 * range from the owner's 2026-12-26 price decision (see PRODUCT.md).
 */
export function localBusinessSchema(): JsonObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'LocalBusiness',
    '@id': BUSINESS_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    telephone: SITE.phoneE164,
    description: `شركة تنظيف في ${SITE.serviceAreaText}، خبرة أكثر من 8 سنوات.`,
    image: `${SITE.url}/images/og-default.jpg`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE.url}/images/logo.png`,
    },
    areaServed: { ...AREA_SERVED },
    priceRange: 'SAR 50+',
  };
}

export function serviceSchema(input: {
  name: string;
  description: string;
  url: string;
}): JsonObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Service',
    name: input.name,
    description: input.description,
    url: input.url,
    provider: { '@id': BUSINESS_ID },
    areaServed: { ...AREA_SERVED },
  };
}

export function faqSchema(faqs: { q: string; a: string }[]): JsonObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

export function articleSchema(input: {
  title: string;
  description: string;
  publishedAt: Date;
  updatedAt?: Date;
  url: string;
}): JsonObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'Article',
    headline: input.title,
    description: input.description,
    datePublished: input.publishedAt.toISOString(),
    dateModified: (input.updatedAt ?? input.publishedAt).toISOString(),
    author: { '@type': 'Organization', name: SITE.name },
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      logo: { '@type': 'ImageObject', url: `${SITE.url}/images/logo.png` },
    },
    mainEntityOfPage: canonicalUrl(input.url),
    inLanguage: 'ar',
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]): JsonObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function websiteSchema(): JsonObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'WebSite',
    name: SITE.name,
    url: `${SITE.url}/`,
    inLanguage: 'ar',
  };
}
