import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Calculator from '@/components/calculator/Calculator';
import CalculatorGuide from '@/components/calculator/CalculatorGuide';
import LastUpdated from '@/components/ui/LastUpdated';
import { pageMetadata } from '@/lib/site';

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }> 
}) {
  const { locale } = await params;
  const titles = { 
    fr: 'Simulation épargne et ETF : calculateur avec taxes belges', 
    nl: 'Simulatie sparen en ETF: calculator met Belgische taksen', 
    en: 'Savings and ETF Calculator for Belgium, Taxes Included' 
  }
  const descriptions = { 
    fr: 'Simulez votre épargne mensuelle ou un capital de départ : compte épargne, compte à terme, Branche 21 ou ETF. Frais et taxes belges inclus, sans inscription.', 
    nl: 'Simuleer wat uw maandelijkse storting of startkapitaal oplevert: spaarrekening, termijnrekening, tak 21 of ETF. Inclusief Belgische taksen, zonder registratie.', 
    en: 'Simulate your monthly savings or a starting amount: savings account, term deposit, branch 21 or ETF. Belgian fees and taxes included, no sign-up.' 
  }
  return pageMetadata({
    locale,
    path: '/calculateur',
    title: titles[locale as keyof typeof titles] ?? titles.fr,
    description: descriptions[locale as keyof typeof descriptions] ?? descriptions.fr,
  });
}

export default async function CalculateurPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations('calculator');

  return (
    <div className="min-h-screen bg-[var(--warm-white)]">
      {/* Dark header strip */}
      <div className="bg-[var(--forest-deep)] px-6 pb-12 pt-28">
        <div className="mx-auto max-w-6xl">
          <h1 className="font-heading text-3xl font-semibold text-[var(--warm-white)] md:text-4xl">
            {t('heading')}
          </h1>
          <p className="mt-3 max-w-xl text-[var(--warm-white)]/70">
            {t('subtitle')}
          </p>
        </div>
      </div>

      {/* Calculator body */}
      <div className="mx-auto max-w-6xl px-6 py-12">
        {/* Calculator reads useSearchParams() to restore a shared simulation,
            which needs a boundary now that this page is prerendered. */}
        <Suspense fallback={<div className="min-h-[600px]" />}>
          <Calculator />
        </Suspense>
        <CalculatorGuide />
        <LastUpdated path="/calculateur" />
      </div>
    </div>
  );
}
