/**
 * Confirmed site constants (NAP + service area).
 * Only information confirmed in PRODUCT.md belongs here.
 */
export const SITE = {
  url: 'https://anwarbesha.com',
  name: 'أنوار بيشة',
  phoneDisplay: '0532406861',
  phoneE164: '+966532406861',
  telHref: 'tel:+966532406861',
  whatsappUrl: 'https://wa.me/966532406861',
  areaServed: 'بيشة',
  serviceAreaText: 'بيشة وجميع مراكزها وما حولها',
} as const;

/** Absolute canonical URL on https://anwarbesha.com, always ending with "/". */
export function canonicalUrl(path: string): string {
  const url = new URL(path || '/', SITE.url);
  if (!url.pathname.endsWith('/')) url.pathname = `${url.pathname}/`;
  return url.href;
}

/** WhatsApp chat link on the confirmed number with a URL-encoded message. */
export function whatsappUrlWithText(text: string): string {
  return `${SITE.whatsappUrl}?text=${encodeURIComponent(text)}`;
}
