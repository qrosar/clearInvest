import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { STRATEGIES } from '@/lib/strategies/strategies';
import { STRATEGY_CONTENT } from '@/lib/strategies/strategyContent';
import StrategyDetail from '@/components/strategies/StrategyDetail';
import WebnVsImie from '@/components/strategies/WebnVsImie';
import { leadingSentences, pageMetadata } from '@/lib/site';
import { asDynamic } from '@/lib/i18n/dynamicKeys';

interface Props {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id, locale } = await params;
  const t = await getTranslations({ locale, namespace: 'data.strategies' });
  const tDyn = asDynamic(t);
  
  const strategy = STRATEGIES.find(s => s.id === id);
  if (!strategy) return {};

  const tDetail = await getTranslations({ locale, namespace: 'strategyDetail' });
  const name = tDyn(`${id}.name`);
  const tickers = strategy.etfs.map(e => e.ticker).join(' + ');

  // This page also compares IMIE with its rivals, which is what people search for.
  if (id === 'tout-en-un') {
    return pageMetadata({
      locale,
      path: `/strategies/${id}`,
      title: t('tout-en-un.meta_title'),
      description: t('tout-en-un.meta_description'),
    });
  }

  return pageMetadata({
    locale,
    path: `/strategies/${id}`,
    title: `${name} (${tickers}) — ${tDetail('meta_title_suffix')}`,
    description: leadingSentences(tDyn(`${id}.description`), 160),
  });
}

export async function generateStaticParams() {
  const locales = ['fr', 'nl', 'en'];
  return locales.flatMap(locale =>
    STRATEGIES.map(s => ({ locale, id: s.id }))
  );
}

export default async function StrategyDetailRoute({ params }: Props) {
  const { id, locale } = await params;
  setRequestLocale(locale);

  const strategy = STRATEGIES.find(s => s.id === id);
  if (!strategy) notFound();

  const content = STRATEGY_CONTENT[id] ?? null;

  return (
    <StrategyDetail
      strategy={strategy}
      content={content}
      comparison={id === 'tout-en-un' ? <WebnVsImie /> : undefined}
    />
  );
}
