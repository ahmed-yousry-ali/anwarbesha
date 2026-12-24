import { SITE } from './site';

export type JsonObject = Record<string, unknown>;

const SCHEMA_CONTEXT = 'https://schema.org';
const BUSINESS_ID = `${SITE.url}/#business`;
const AREA_SERVED = { '@type': 'City', name: SITE.areaServed };

/**
 * LocalBusiness built from confirmed NAP only.
 * Deliberately omits address, openingHours, priceRange, review and aggregateRating
 * until the owner confirms them.
 */
export function localBusinessSchema(): JsonObject {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'LocalBusiness',
    '@id': BUSINESS_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    telephone: SITE.phoneE164,
    image: `${SITE.url}/images/og-default.jpg`,
    logo: `${SITE.url}/images/logo.png`,
    areaServed: { ...AREA_SERVED },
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
