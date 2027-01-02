import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';

/**
 * Canonical origin for the site.
 *
 * Set NEXT_PUBLIC_SITE_URL on preview deployments so they don't emit
 * production canonicals and hreflang tags that point away from themselves.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://clearinvest.be'
).replace(/\/$/, '');

/** Absolute URL for a locale + path, e.g. absoluteUrl('nl', '/brokers'). */
export function absoluteUrl(locale: string, path = ''): string {
  return `${SITE_URL}/${locale}${path}`;
}

/**
 * When each route was last reviewed, keyed by path below the locale segment.
 *
 * Single source of truth: the <LastUpdated> footer and the sitemap's
 * `lastModified` both read from here, so the date Google sees can no longer
 * drift from the date the page shows. Bump the entry when you revise a page.
 */
export const PAGE_UPDATED: Record<string, string> = {
  '': '2026-12-28',
  '/strategies': '2026-12-28',
  '/strategies/monde-simplifie': '2027-01-02',
  '/strategies/monde-complet': '2027-01-02',
  '/strategies/tout-en-un': '2027-01-02',
  '/calculateur': '2027-01-02',
  '/brokers': '2026-12-28',
  '/questions': '2027-01-02',
  '/comprendre': '2026-05-01',
  '/comprendre/etf': '2027-01-02',
  '/comprendre/fiscalite': '2026-12-28',
  '/comprendre/produits-bancaires': '2026-12-28',
  '/ressources': '2026-08-02',
  '/ressources/premier-achat': '2026-10-13',
  '/ressources/declarer-compte-etranger': '2026-10-13',
  '/ressources/immobilier-vs-etf': '2027-01-02',
  '/ressources/glossaire': '2027-01-02',
  '/analyse-produits': '2026-12-28',
  '/analyse-produits/ethias-savings-21': '2026-12-28',
  '/analyse-produits/kbc-pricos': '2026-04-08',
  '/analyse-produits/argenta-pensioenspaarfonds': '2026-04-08',
  '/analyse-produits/bnp-b-pension': '2026-04-09',
  '/analyse-produits/belfius-pension-high-equities': '2026-04-10',
  '/analyse-produits/nn-strategy': '2026-04-12',
  '/analyse-produits/ag-fund-plus': '2026-04-12',
  '/analyse-produits/baloise-invest': '2026-04-12',
  '/analyse-produits/axa-index4p': '2026-04-17',
  '/analyse-produits/vivium-selection': '2026-04-18',
  '/analyse-produits/crelan-invest-opportunities': '2026-04-27',
  '/analyse-produits/bnp-comfort-equity': '2026-04-30',
  '/analyse-produits/carmignac-investissement': '2026-04-30',
  '/analyse-produits/ag-safe-plus': '2026-12-28',
  '/analyse-produits/belfius-invest-capital-safe': '2026-12-28',
  '/a-propos': '2026-08-04',
  '/mentions-legales': '2026-10-13',
  '/politique-confidentialite': '2026-08-04',
};

/** Static routes for the sitemap, with their crawl hints. */
export const ROUTE_META: {
  path: string;
  priority: number;
  changeFrequency: 'weekly' | 'monthly' | 'yearly';
}[] = [
  { path: '', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/strategies', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/calculateur', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/brokers', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/analyse-produits', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/questions', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/comprendre', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/comprendre/etf', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/comprendre/produits-bancaires', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/comprendre/fiscalite', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/ressources', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/ressources/premier-achat', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/ressources/declarer-compte-etranger', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/ressources/immobilier-vs-etf', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/ressources/glossaire', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/a-propos', priority: 0.4, changeFrequency: 'yearly' },
  { path: '/mentions-legales', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/politique-confidentialite', priority: 0.3, changeFrequency: 'yearly' },
  // Product analyses — every entry in PAGE_UPDATED under /analyse-produits/
  ...Object.keys(PAGE_UPDATED)
    .filter(p => p.startsWith('/analyse-produits/'))
    .map(path => ({ path, priority: 0.8, changeFrequency: 'monthly' as const })),
];

/**
 * Canonical + hreflang block for a page.
 *
 * `path` is the route below the locale segment ('' for the locale root,
 * '/comprendre/fiscalite' otherwise). Every locale gets an alternate pointing
 * at the *same* page rather than at its locale root, which is what tells Google
 * that /fr/brokers and /nl/brokers are translations of one another.
 */
export function buildAlternates(locale: string, path = '') {
  const languages: Record<string, string> = {};

  for (const l of routing.locales) {
    languages[l] = absoluteUrl(l, path);
  }
  languages['x-default'] = absoluteUrl(routing.defaultLocale, path);

  return {
    canonical: absoluteUrl(locale, path),
    languages,
  };
}

/** Appended to page titles when the result still fits in a search result. */
const TITLE_SUFFIX = ' | ClearInvest';

/** Google truncates titles at roughly 60 characters. */
const TITLE_MAX = 60;

/** Open Graph wants language_TERRITORY codes, not bare language tags. */
const OG_LOCALE: Record<string, string> = { fr: 'fr_BE', nl: 'nl_BE', en: 'en_GB' };

/**
 * Complete metadata for one page: title, description, canonical, hreflang and
 * social card.
 *
 * Next.js replaces `openGraph` and `twitter` wholesale instead of merging them
 * with the parent layout's. A page that omits them inherits the homepage's
 * title and URL, and a page that sets only some fields loses the image. Going
 * through this helper keeps every page's share card its own, and complete.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: string;
  /** Route below the locale segment, '' for the homepage. */
  path: string;
  title: string;
  description: string;
}): Metadata {
  const image = {
    url: (routing.locales as readonly string[]).includes(locale)
      ? `/og-image-${locale}.png`
      : '/og-image.png',
    width: 1200,
    height: 630,
    alt: title,
  };

  return {
    // The brand suffix is dropped when it would push the title past the limit:
    // the site name already appears next to the URL in search results.
    title: {
      absolute:
        title.includes('ClearInvest') || title.length + TITLE_SUFFIX.length > TITLE_MAX
          ? title
          : title + TITLE_SUFFIX,
    },
    description,
    alternates: buildAlternates(locale, path),
    openGraph: {
      siteName: 'ClearInvest',
      type: 'website',
      locale: OG_LOCALE[locale] ?? OG_LOCALE.fr,
      url: absoluteUrl(locale, path),
      title,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image.url],
    },
  };
}

/**
 * As many whole leading sentences of `text` as fit in `max` characters, and
 * always at least the first — for meta descriptions drawn from page copy.
 */
export function leadingSentences(text: string, max: number): string {
  const [first = '', ...rest] = text.split(/(?<=[.!?])\s+/);
  let out = first;
  for (const sentence of rest) {
    if (out.length + 1 + sentence.length > max) break;
    out += ` ${sentence}`;
  }
  return out;
}
