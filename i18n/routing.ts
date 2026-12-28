import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['fr', 'nl', 'en'],
  defaultLocale: 'fr',
  localeDetection: true,
  // hreflang comes from buildAlternates() and the sitemap. The middleware's Link
  // header declared a different x-default ('/' instead of '/fr').
  alternateLinks: false,
});
