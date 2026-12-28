import { getLocale, getTranslations } from 'next-intl/server';
import { sourcesFor } from '@/lib/sources';

/** The page's sources, from lib/sources.ts. Renders nothing if it lists none. */
export default async function Sources({ path }: { path: string }) {
  const locale = await getLocale();
  const sources = sourcesFor(path, locale);
  if (!sources.length) return null;

  const t = await getTranslations('common');

  return (
    <section className="mt-12 border-t border-[var(--warm-tan)]/50 pt-6">
      <h2 className="text-sm font-semibold text-[var(--charcoal)]">{t('sources_title')}</h2>
      <ul className="mt-3 space-y-2 text-sm text-[var(--charcoal)]/75">
        {sources.map(({ publisher, title, href }) => (
          <li key={href}>
            {publisher} —{' '}
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--forest)] underline underline-offset-2 hover:no-underline"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
